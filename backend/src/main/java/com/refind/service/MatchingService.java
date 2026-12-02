package com.refind.service;

import com.refind.dto.MatchDtos;
import com.refind.exception.ForbiddenException;
import com.refind.exception.ResourceNotFoundException;
import com.refind.mapper.DtoMapper;
import com.refind.model.*;
import com.refind.repository.ItemRepository;
import com.refind.repository.MatchRecordRepository;
import com.refind.util.GeoLocationUtil;
import com.refind.util.TextSimilarityUtil;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class MatchingService {

    /**
     * Extension point for future AI image recognition / embedding similarity.
     */
    public interface ImageSimilarityProvider {
        double computeImageSimilarity(Item lostItem, Item foundItem);
    }

    private final ItemRepository itemRepository;
    private final MatchRecordRepository matchRecordRepository;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;
    private final DtoMapper dtoMapper;

    private final double weightCategory;
    private final double weightLocation;
    private final double weightDate;
    private final double weightDescription;
    private final double minScoreThreshold;
    private final double strongMatchThreshold;

    public MatchingService(
            ItemRepository itemRepository,
            MatchRecordRepository matchRecordRepository,
            NotificationService notificationService,
            AuditLogService auditLogService,
            DtoMapper dtoMapper,
            @Value("${refind.matching.weight-category:0.30}") double weightCategory,
            @Value("${refind.matching.weight-location:0.25}") double weightLocation,
            @Value("${refind.matching.weight-date:0.20}") double weightDate,
            @Value("${refind.matching.weight-description:0.25}") double weightDescription,
            @Value("${refind.matching.min-score-threshold:45.0}") double minScoreThreshold,
            @Value("${refind.matching.strong-match-threshold:70.0}") double strongMatchThreshold) {
        this.itemRepository = itemRepository;
        this.matchRecordRepository = matchRecordRepository;
        this.notificationService = notificationService;
        this.auditLogService = auditLogService;
        this.dtoMapper = dtoMapper;
        this.weightCategory = weightCategory;
        this.weightLocation = weightLocation;
        this.weightDate = weightDate;
        this.weightDescription = weightDescription;
        this.minScoreThreshold = minScoreThreshold;
        this.strongMatchThreshold = strongMatchThreshold;
    }

    public List<MatchRecord> evaluateMatchesForItem(Item newItem) {
        if (newItem.getStatus() == ItemStatus.RECOVERED || newItem.getStatus() == ItemStatus.CLOSED) {
            return List.of();
        }
        ItemType oppositeType = newItem.getType() == ItemType.LOST ? ItemType.FOUND : ItemType.LOST;
        List<Item> candidates = itemRepository.findByTypeAndStatusIn(
                oppositeType,
                List.of(ItemStatus.ACTIVE, ItemStatus.MATCHED)
        );

        List<MatchRecord> createdMatches = new ArrayList<>();
        for (Item candidate : candidates) {
            // Do not match an item against another report by the same user
            if (candidate.getReporterId().equals(newItem.getReporterId())) {
                continue;
            }
            Item lostItem = newItem.getType() == ItemType.LOST ? newItem : candidate;
            Item foundItem = newItem.getType() == ItemType.FOUND ? newItem : candidate;

            // Prevent duplicate matches
            if (matchRecordRepository.findByLostItemIdAndFoundItemId(lostItem.getId(), foundItem.getId()).isPresent()) {
                continue;
            }

            MatchScoreResult scoreResult = calculateMatchScore(lostItem, foundItem);
            if (scoreResult.scorePercentage() >= minScoreThreshold) {
                MatchRecord record = new MatchRecord();
                record.setLostItemId(lostItem.getId());
                record.setFoundItemId(foundItem.getId());
                record.setLostReporterId(lostItem.getReporterId());
                record.setFoundReporterId(foundItem.getReporterId());
                record.setScorePercentage(scoreResult.scorePercentage());
                record.setReasons(scoreResult.reasons());

                MatchRecord saved = matchRecordRepository.save(record);
                createdMatches.add(saved);

                // Transition ACTIVE items to MATCHED
                boolean itemsUpdated = false;
                if (lostItem.getStatus() == ItemStatus.ACTIVE) {
                    lostItem.setStatus(ItemStatus.MATCHED);
                    itemRepository.save(lostItem);
                    itemsUpdated = true;
                }
                if (foundItem.getStatus() == ItemStatus.ACTIVE) {
                    foundItem.setStatus(ItemStatus.MATCHED);
                    itemRepository.save(foundItem);
                    itemsUpdated = true;
                }
                if (itemsUpdated) {
                    auditLogService.record(newItem.getReporterId(), "system", AuditAction.MATCH_GENERATED,
                            "MATCH", saved.getId(),
                            String.format("Match %.1f%% between lost [%s] and found [%s]",
                                    saved.getScorePercentage(), lostItem.getTitle(), foundItem.getTitle()));
                }

                if (scoreResult.scorePercentage() >= strongMatchThreshold) {
                    notifyMatchParties(saved, lostItem, foundItem);
                }
            }
        }
        return createdMatches;
    }

    public MatchScoreResult calculateMatchScore(Item lostItem, Item foundItem) {
        List<String> reasons = new ArrayList<>();

        // 1. Category score
        double categoryScore = lostItem.getCategory() == foundItem.getCategory() ? 1.0 : 0.0;
        if (categoryScore == 1.0) {
            reasons.add("Same category: " + lostItem.getCategory().name().replace("_", " "));
        }

        // 2. Location proximity
        double locationScore = GeoLocationUtil.computeLocationProximity(
                lostItem.getCity(), lostItem.getLocation(),
                foundItem.getCity(), foundItem.getLocation()
        );
        if (locationScore >= 0.85) {
            reasons.add("Very close location in " + lostItem.getCity());
        } else if (locationScore >= 0.65) {
            reasons.add("Same city: " + lostItem.getCity());
        }

        // 3. Date proximity (within 14 days scales linearly, 0 after 30 days)
        double dateScore = 0.0;
        if (lostItem.getIncidentDate() != null && foundItem.getIncidentDate() != null) {
            long daysDiff = Math.abs(ChronoUnit.DAYS.between(lostItem.getIncidentDate(), foundItem.getIncidentDate()));
            if (daysDiff == 0) {
                dateScore = 1.0;
                reasons.add("Reported on the exact same date");
            } else if (daysDiff <= 3) {
                dateScore = 0.85;
                reasons.add("Reported within " + daysDiff + " day(s) of each other");
            } else if (daysDiff <= 7) {
                dateScore = 0.65;
                reasons.add("Reported within the same week");
            } else if (daysDiff <= 14) {
                dateScore = 0.40;
            } else if (daysDiff <= 30) {
                dateScore = 0.20;
            }
        }

        // 4. Description & Title similarity
        String lostText = (lostItem.getTitle() != null ? lostItem.getTitle() : "") + " "
                + (lostItem.getDescription() != null ? lostItem.getDescription() : "");
        String foundText = (foundItem.getTitle() != null ? foundItem.getTitle() : "") + " "
                + (foundItem.getDescription() != null ? foundItem.getDescription() : "");
        double descScore = TextSimilarityUtil.computeSimilarity(lostText, foundText);
        if (descScore >= 0.45) {
            reasons.add("High keyword & description similarity");
        } else if (descScore >= 0.20) {
            reasons.add("Matching keywords in title/description");
        }

        double weighted = (categoryScore * weightCategory)
                + (locationScore * weightLocation)
                + (dateScore * weightDate)
                + (descScore * weightDescription);

        double percentage = Math.round(weighted * 1000.0) / 10.0;
        return new MatchScoreResult(percentage, reasons);
    }

    private void notifyMatchParties(MatchRecord match, Item lostItem, Item foundItem) {
        String scoreText = String.format("%.0f%%", match.getScorePercentage());
        notificationService.createAndSend(
                lostItem.getReporterId(),
                NotificationType.POTENTIAL_MATCH,
                "Potential match found (" + scoreText + ")",
                "A found item \"" + foundItem.getTitle() + "\" in " + foundItem.getCity()
                        + " closely matches your lost report \"" + lostItem.getTitle() + "\".",
                match.getId(),
                "MATCH"
        );
        notificationService.createAndSend(
                foundItem.getReporterId(),
                NotificationType.POTENTIAL_MATCH,
                "Potential match found (" + scoreText + ")",
                "A lost report \"" + lostItem.getTitle() + "\" in " + lostItem.getCity()
                        + " closely matches your found item \"" + foundItem.getTitle() + "\".",
                match.getId(),
                "MATCH"
        );
    }

    public List<MatchDtos.MatchDto> getMatchesForUser(String userId, boolean isAdmin) {
        List<MatchRecord> records = matchRecordRepository
                .findByLostReporterIdOrFoundReporterIdOrderByScorePercentageDesc(userId, userId);
        return toMatchDtos(records, userId, isAdmin);
    }

    public List<MatchDtos.MatchDto> getMatchesForItem(String itemId, String userId, boolean isAdmin) {
        Item item = itemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found"));
        if (!isAdmin && !item.getReporterId().equals(userId)) {
            throw new ForbiddenException("You can only view matches for your own reports");
        }
        List<MatchRecord> records = matchRecordRepository
                .findByLostItemIdOrFoundItemIdOrderByScorePercentageDesc(itemId, itemId);
        return toMatchDtos(records, userId, isAdmin);
    }

    public void dismissMatch(String matchId, String userId) {
        MatchRecord record = matchRecordRepository.findById(matchId)
                .orElseThrow(() -> new ResourceNotFoundException("Match not found"));
        if (!record.getLostReporterId().equals(userId) && !record.getFoundReporterId().equals(userId)) {
            throw new ForbiddenException("You are not a party to this match");
        }
        record.setDismissed(true);
        matchRecordRepository.save(record);
    }

    private List<MatchDtos.MatchDto> toMatchDtos(List<MatchRecord> records, String viewerId, boolean isAdmin) {
        List<MatchDtos.MatchDto> dtos = new ArrayList<>();
        for (MatchRecord record : records) {
            if (record.isDismissed()) continue;
            Optional<Item> lostOpt = itemRepository.findById(record.getLostItemId());
            Optional<Item> foundOpt = itemRepository.findById(record.getFoundItemId());
            if (lostOpt.isEmpty() || foundOpt.isEmpty()) continue;

            MatchDtos.MatchDto dto = new MatchDtos.MatchDto();
            dto.setId(record.getId());
            dto.setScorePercentage(record.getScorePercentage());
            dto.setReasons(record.getReasons());
            dto.setDismissed(record.isDismissed());
            dto.setCreatedAt(record.getCreatedAt());
            dto.setLostItem(dtoMapper.toItemDto(lostOpt.get(), viewerId, isAdmin));
            dto.setFoundItem(dtoMapper.toItemDto(foundOpt.get(), viewerId, isAdmin));
            dtos.add(dto);
        }
        return dtos;
    }

    public record MatchScoreResult(double scorePercentage, List<String> reasons) {}
}
