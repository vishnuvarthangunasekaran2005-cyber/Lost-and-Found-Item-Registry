package com.refind.service;

import com.refind.dto.ItemDtos;
import com.refind.dto.PagedResponse;
import com.refind.exception.BadRequestException;
import com.refind.exception.ForbiddenException;
import com.refind.exception.ResourceNotFoundException;
import com.refind.mapper.DtoMapper;
import com.refind.model.*;
import com.refind.repository.ItemRepository;
import com.refind.repository.UserRepository;
import com.refind.security.UserPrincipal;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;

@Service
public class ItemService {

    private final ItemRepository itemRepository;
    private final UserRepository userRepository;
    private final MongoTemplate mongoTemplate;
    private final DtoMapper dtoMapper;
    private final MatchingService matchingService;
    private final AuditLogService auditLogService;

    public ItemService(
            ItemRepository itemRepository,
            UserRepository userRepository,
            MongoTemplate mongoTemplate,
            DtoMapper dtoMapper,
            MatchingService matchingService,
            AuditLogService auditLogService) {
        this.itemRepository = itemRepository;
        this.userRepository = userRepository;
        this.mongoTemplate = mongoTemplate;
        this.dtoMapper = dtoMapper;
        this.matchingService = matchingService;
        this.auditLogService = auditLogService;
    }

    public ItemDtos.ItemDto createItem(ItemDtos.CreateItemRequest request, UserPrincipal principal) {
        User reporter = userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Reporter account not found"));

        Item item = new Item();
        item.setReporterId(reporter.getId());
        item.setReporterName(reporter.getFullName());
        item.setType(request.getType());
        item.setStatus(ItemStatus.ACTIVE);
        item.setTitle(request.getTitle().trim());
        item.setCategory(request.getCategory());
        item.setDescription(request.getDescription().trim());
        item.setPrivateIdentifyingDetails(request.getPrivateIdentifyingDetails());
        item.setVerificationQuestion(request.getVerificationQuestion());
        item.setLocation(request.getLocation().trim());
        item.setCity(request.getCity().trim());
        item.setIncidentDate(request.getIncidentDate());
        item.setApproximateTime(request.getApproximateTime());
        item.setImageUrls(request.getImageUrls());

        Item saved = itemRepository.save(item);
        auditLogService.record(reporter.getId(), reporter.getEmail(), AuditAction.ITEM_CREATED,
                "ITEM", saved.getId(), "Reported " + saved.getType() + " item: " + saved.getTitle());

        // Run smart matching engine asynchronously/inline to discover potential matches immediately
        matchingService.evaluateMatchesForItem(saved);

        Item refreshed = itemRepository.findById(saved.getId()).orElse(saved);
        return dtoMapper.toItemDto(refreshed, principal.getId(), principal.isAdmin());
    }

    public PagedResponse<ItemDtos.ItemDto> searchItems(
            String q,
            ItemType type,
            ItemCategory category,
            String city,
            ItemStatus status,
            LocalDate dateFrom,
            LocalDate dateTo,
            String sortBy,
            String sortDir,
            int page,
            int size,
            String viewerId,
            boolean isAdmin) {

        List<Criteria> criteriaList = new ArrayList<>();

        if (q != null && !q.isBlank()) {
            String escaped = Pattern.quote(q.trim());
            criteriaList.add(new Criteria().orOperator(
                    Criteria.where("title").regex(escaped, "i"),
                    Criteria.where("description").regex(escaped, "i"),
                    Criteria.where("location").regex(escaped, "i"),
                    Criteria.where("city").regex(escaped, "i")
            ));
        }
        if (type != null) {
            criteriaList.add(Criteria.where("type").is(type));
        }
        if (category != null) {
            criteriaList.add(Criteria.where("category").is(category));
        }
        if (city != null && !city.isBlank()) {
            criteriaList.add(Criteria.where("city").regex(Pattern.quote(city.trim()), "i"));
        }
        if (status != null) {
            criteriaList.add(Criteria.where("status").is(status));
        }
        if (dateFrom != null && dateTo != null) {
            criteriaList.add(Criteria.where("incidentDate").gte(dateFrom).lte(dateTo));
        } else if (dateFrom != null) {
            criteriaList.add(Criteria.where("incidentDate").gte(dateFrom));
        } else if (dateTo != null) {
            criteriaList.add(Criteria.where("incidentDate").lte(dateTo));
        }

        Query query = new Query();
        if (!criteriaList.isEmpty()) {
            query.addCriteria(new Criteria().andOperator(criteriaList.toArray(new Criteria[0])));
        }

        long total = mongoTemplate.count(query, Item.class);

        String sortField = "incidentDate".equals(sortBy) ? "incidentDate" : "createdAt";
        Sort.Direction direction = "asc".equalsIgnoreCase(sortDir) ? Sort.Direction.ASC : Sort.Direction.DESC;
        PageRequest pageable = PageRequest.of(page, size, Sort.by(direction, sortField));
        query.with(pageable);

        List<ItemDtos.ItemDto> items = mongoTemplate.find(query, Item.class).stream()
                .map(item -> dtoMapper.toItemDto(item, viewerId, isAdmin))
                .toList();

        Page<ItemDtos.ItemDto> pageResult = new PageImpl<>(items, pageable, total);
        return PagedResponse.from(pageResult);
    }

    public ItemDtos.ItemDto getItemById(String id, String viewerId, boolean isAdmin) {
        Item item = itemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found"));
        return dtoMapper.toItemDto(item, viewerId, isAdmin);
    }

    public PagedResponse<ItemDtos.ItemDto> getMyItems(String userId, int page, int size) {
        PageRequest pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<ItemDtos.ItemDto> result = itemRepository.findByReporterId(userId, pageable)
                .map(item -> dtoMapper.toItemDto(item, userId, false));
        return PagedResponse.from(result);
    }

    public List<ItemDtos.ItemDto> getRecentPublicItems() {
        return itemRepository.findTop8ByStatusInOrderByCreatedAtDesc(
                        List.of(ItemStatus.ACTIVE, ItemStatus.MATCHED, ItemStatus.CLAIMED))
                .stream()
                .map(item -> dtoMapper.toItemDto(item, null, false))
                .toList();
    }

    public ItemDtos.ItemDto updateItem(String id, ItemDtos.UpdateItemRequest request, UserPrincipal principal) {
        Item item = itemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found"));
        if (!principal.isAdmin() && !item.getReporterId().equals(principal.getId())) {
            throw new ForbiddenException("You can only edit your own reports");
        }
        if (item.getStatus() == ItemStatus.RECOVERED || item.getStatus() == ItemStatus.CLOSED) {
            throw new BadRequestException("Cannot edit an item that is already " + item.getStatus());
        }

        if (request.getTitle() != null) item.setTitle(request.getTitle().trim());
        if (request.getCategory() != null) item.setCategory(request.getCategory());
        if (request.getDescription() != null) item.setDescription(request.getDescription().trim());
        if (request.getPrivateIdentifyingDetails() != null) {
            item.setPrivateIdentifyingDetails(request.getPrivateIdentifyingDetails());
        }
        if (request.getVerificationQuestion() != null) item.setVerificationQuestion(request.getVerificationQuestion());
        if (request.getLocation() != null) item.setLocation(request.getLocation().trim());
        if (request.getCity() != null) item.setCity(request.getCity().trim());
        if (request.getIncidentDate() != null) item.setIncidentDate(request.getIncidentDate());
        if (request.getApproximateTime() != null) item.setApproximateTime(request.getApproximateTime());
        if (request.getImageUrls() != null) item.setImageUrls(request.getImageUrls());

        Item saved = itemRepository.save(item);
        auditLogService.record(principal.getId(), principal.getEmail(), AuditAction.ITEM_UPDATED,
                "ITEM", saved.getId(), "Updated report: " + saved.getTitle());
        return dtoMapper.toItemDto(saved, principal.getId(), principal.isAdmin());
    }

    public ItemDtos.ItemDto closeItem(String id, UserPrincipal principal) {
        Item item = itemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found"));
        if (!principal.isAdmin() && !item.getReporterId().equals(principal.getId())) {
            throw new ForbiddenException("You can only close your own reports");
        }
        if (item.getStatus() == ItemStatus.RECOVERED) {
            throw new BadRequestException("Recovered items cannot be closed");
        }
        item.setStatus(ItemStatus.CLOSED);
        Item saved = itemRepository.save(item);
        auditLogService.record(principal.getId(), principal.getEmail(), AuditAction.ITEM_CLOSED,
                "ITEM", saved.getId(), "Closed report: " + saved.getTitle());
        return dtoMapper.toItemDto(saved, principal.getId(), principal.isAdmin());
    }

    public void deleteItem(String id, UserPrincipal principal) {
        Item item = itemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found"));
        if (!principal.isAdmin() && !item.getReporterId().equals(principal.getId())) {
            throw new ForbiddenException("You can only delete your own reports");
        }
        itemRepository.delete(item);
        auditLogService.record(principal.getId(), principal.getEmail(), AuditAction.ITEM_DELETED,
                "ITEM", id, "Deleted report: " + item.getTitle());
    }
}
