package com.refind.service;

import com.refind.dto.ClaimDtos;
import com.refind.dto.DashboardDtos;
import com.refind.exception.BadRequestException;
import com.refind.exception.ConflictException;
import com.refind.exception.ForbiddenException;
import com.refind.exception.ResourceNotFoundException;
import com.refind.mapper.DtoMapper;
import com.refind.model.*;
import com.refind.repository.AuditLogRepository;
import com.refind.repository.ClaimRepository;
import com.refind.repository.ItemRepository;
import com.refind.security.UserPrincipal;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;

@Service
public class ClaimService {

    private final ClaimRepository claimRepository;
    private final ItemRepository itemRepository;
    private final AuditLogRepository auditLogRepository;
    private final DtoMapper dtoMapper;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;

    public ClaimService(
            ClaimRepository claimRepository,
            ItemRepository itemRepository,
            AuditLogRepository auditLogRepository,
            DtoMapper dtoMapper,
            NotificationService notificationService,
            AuditLogService auditLogService) {
        this.claimRepository = claimRepository;
        this.itemRepository = itemRepository;
        this.auditLogRepository = auditLogRepository;
        this.dtoMapper = dtoMapper;
        this.notificationService = notificationService;
        this.auditLogService = auditLogService;
    }

    public ClaimDtos.ClaimDto submitClaim(ClaimDtos.CreateClaimRequest request, UserPrincipal principal) {
        Item item = itemRepository.findById(request.getItemId())
                .orElseThrow(() -> new ResourceNotFoundException("Item not found"));

        if (item.getReporterId().equals(principal.getId())) {
            throw new BadRequestException("You cannot submit an ownership claim on your own report");
        }
        if (item.getStatus() == ItemStatus.RECOVERED || item.getStatus() == ItemStatus.CLOSED) {
            throw new BadRequestException("This item is no longer open for claims");
        }

        claimRepository.findByItemIdAndClaimantIdAndStatusIn(
                item.getId(), principal.getId(), List.of(ClaimStatus.PENDING, ClaimStatus.APPROVED)
        ).ifPresent(existing -> {
            throw new ConflictException("You already have an active claim for this item");
        });

        Claim claim = new Claim();
        claim.setItemId(item.getId());
        claim.setItemTitle(item.getTitle());
        claim.setItemOwnerId(item.getReporterId());
        claim.setClaimantId(principal.getId());
        claim.setClaimantName(principal.getFullName());
        claim.setMatchId(request.getMatchId());
        claim.setStatus(ClaimStatus.PENDING);
        claim.setOwnershipProofDescription(request.getOwnershipProofDescription().trim());
        claim.setVerificationAnswer(request.getVerificationAnswer());
        claim.setPrivateEvidenceUrls(request.getPrivateEvidenceUrls());

        Claim saved = claimRepository.save(claim);

        auditLogService.record(principal.getId(), principal.getEmail(), AuditAction.CLAIM_SUBMITTED,
                "CLAIM", saved.getId(), "Submitted ownership claim for item: " + item.getTitle());

        notificationService.createAndSend(
                item.getReporterId(),
                NotificationType.CLAIM_SUBMITTED,
                "New ownership claim received",
                principal.getFullName() + " submitted an ownership claim for \"" + item.getTitle() + "\". Please review their verification details.",
                saved.getId(),
                "CLAIM"
        );

        return dtoMapper.toClaimDto(saved, principal.getId(), principal.isAdmin());
    }

    public ClaimDtos.ClaimDto addEvidence(String claimId, ClaimDtos.AddEvidenceRequest request, UserPrincipal principal) {
        Claim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new ResourceNotFoundException("Claim not found"));
        if (!claim.getClaimantId().equals(principal.getId())) {
            throw new ForbiddenException("Only the claimant can add evidence to this claim");
        }
        if (claim.getStatus() == ClaimStatus.REJECTED) {
            throw new BadRequestException("Cannot add evidence to a rejected claim");
        }
        if (request.getEvidenceUrls() != null && !request.getEvidenceUrls().isEmpty()) {
            claim.getPrivateEvidenceUrls().addAll(request.getEvidenceUrls());
        }
        if (request.getAdditionalNote() != null && !request.getAdditionalNote().isBlank()) {
            claim.setOwnershipProofDescription(
                    claim.getOwnershipProofDescription() + "\n[Additional Evidence]: " + request.getAdditionalNote().trim()
            );
        }
        Claim saved = claimRepository.save(claim);
        auditLogService.record(principal.getId(), principal.getEmail(), AuditAction.CLAIM_SUBMITTED,
                "CLAIM", saved.getId(), "Added additional verification evidence");
        return dtoMapper.toClaimDto(saved, principal.getId(), principal.isAdmin());
    }

    /**
     * Human verification is strictly required before approving or rejecting any claim.
     */
    public ClaimDtos.ClaimDto reviewClaim(String claimId, ClaimDtos.ReviewClaimRequest request, UserPrincipal principal) {
        Claim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new ResourceNotFoundException("Claim not found"));

        if (!principal.isAdmin() && !claim.getItemOwnerId().equals(principal.getId())) {
            throw new ForbiddenException("Only the item reporter or an admin can review this claim");
        }
        if (claim.getStatus() != ClaimStatus.PENDING) {
            throw new BadRequestException("Only pending claims can be reviewed");
        }

        Item item = itemRepository.findById(claim.getItemId())
                .orElseThrow(() -> new ResourceNotFoundException("Associated item not found"));

        claim.setReviewedAt(Instant.now());
        claim.setReviewNotes(request.getReviewNotes());

        if (request.isApproved()) {
            claim.setStatus(ClaimStatus.APPROVED);
            // State machine: ACTIVE/MATCHED -> CLAIMED
            item.setStatus(ItemStatus.CLAIMED);
            itemRepository.save(item);

            auditLogService.record(principal.getId(), principal.getEmail(), AuditAction.CLAIM_APPROVED,
                    "CLAIM", claim.getId(), "Approved claim for item: " + item.getTitle());

            notificationService.createAndSend(
                    claim.getClaimantId(),
                    NotificationType.CLAIM_APPROVED,
                    "Ownership claim approved",
                    "Your claim for \"" + item.getTitle() + "\" was approved. Please coordinate handover and confirm recovery.",
                    claim.getId(),
                    "CLAIM"
            );
        } else {
            claim.setStatus(ClaimStatus.REJECTED);
            auditLogService.record(principal.getId(), principal.getEmail(), AuditAction.CLAIM_REJECTED,
                    "CLAIM", claim.getId(), "Rejected claim: " + (request.getReviewNotes() != null ? request.getReviewNotes() : "Insufficient proof"));

            notificationService.createAndSend(
                    claim.getClaimantId(),
                    NotificationType.CLAIM_REJECTED,
                    "Ownership claim rejected",
                    "Your claim for \"" + item.getTitle() + "\" was not approved."
                            + (request.getReviewNotes() != null ? " Reason: " + request.getReviewNotes() : ""),
                    claim.getId(),
                    "CLAIM"
            );
        }

        Claim saved = claimRepository.save(claim);
        return dtoMapper.toClaimDto(saved, principal.getId(), principal.isAdmin());
    }

    /**
     * Dual-party physical handover confirmation:
     * Both claimant and item reporter must confirm before transitioning item to RECOVERED.
     */
    public ClaimDtos.ClaimDto confirmHandover(String claimId, UserPrincipal principal) {
        Claim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new ResourceNotFoundException("Claim not found"));
        if (claim.getStatus() != ClaimStatus.APPROVED && claim.getStatus() != ClaimStatus.HANDOVER_CONFIRMED) {
            throw new BadRequestException("Handover can only be confirmed after claim approval");
        }

        Item item = itemRepository.findById(claim.getItemId())
                .orElseThrow(() -> new ResourceNotFoundException("Item not found"));

        boolean isClaimant = claim.getClaimantId().equals(principal.getId());
        boolean isOwner = claim.getItemOwnerId().equals(principal.getId());
        if (!isClaimant && !isOwner) {
            throw new ForbiddenException("Only the claimant or item reporter can confirm handover");
        }

        Instant now = Instant.now();
        if (isClaimant && !claim.isClaimantHandoverConfirmed()) {
            claim.setClaimantHandoverConfirmed(true);
            claim.setClaimantHandoverAt(now);
            item.setOwnerHandoverConfirmed(true);
            item.setOwnerHandoverAt(now);
        }
        if (isOwner && !claim.isOwnerHandoverConfirmed()) {
            claim.setOwnerHandoverConfirmed(true);
            claim.setOwnerHandoverAt(now);
            item.setFinderHandoverConfirmed(true);
            item.setFinderHandoverAt(now);
        }

        auditLogService.record(principal.getId(), principal.getEmail(), AuditAction.HANDOVER_CONFIRMED,
                "CLAIM", claim.getId(), "Physical handover confirmed by " + principal.getFullName());

        if (claim.isClaimantHandoverConfirmed() && claim.isOwnerHandoverConfirmed()) {
            claim.setStatus(ClaimStatus.HANDOVER_CONFIRMED);
            item.setStatus(ItemStatus.RECOVERED);
            item.setRecoveredAt(now);

            auditLogService.record(principal.getId(), principal.getEmail(), AuditAction.ITEM_RECOVERED,
                    "ITEM", item.getId(), "Item marked RECOVERED after dual-party handover confirmation");

            notificationService.createAndSend(
                    claim.getClaimantId(),
                    NotificationType.RECOVERY_CONFIRMED,
                    "Item recovery complete",
                    "Both parties confirmed handover for \"" + item.getTitle() + "\". Status is now RECOVERED.",
                    item.getId(),
                    "ITEM"
            );
            notificationService.createAndSend(
                    claim.getItemOwnerId(),
                    NotificationType.RECOVERY_CONFIRMED,
                    "Item recovery complete",
                    "Both parties confirmed handover for \"" + item.getTitle() + "\". Status is now RECOVERED.",
                    item.getId(),
                    "ITEM"
            );
        } else {
            String otherUserId = isClaimant ? claim.getItemOwnerId() : claim.getClaimantId();
            notificationService.createAndSend(
                    otherUserId,
                    NotificationType.RECOVERY_CONFIRMED,
                    "Handover confirmation pending your confirmation",
                    principal.getFullName() + " confirmed physical handover for \"" + item.getTitle() + "\". Please confirm on your end.",
                    claim.getId(),
                    "CLAIM"
            );
        }

        itemRepository.save(item);
        Claim saved = claimRepository.save(claim);
        return dtoMapper.toClaimDto(saved, principal.getId(), principal.isAdmin());
    }

    public List<ClaimDtos.ClaimDto> getMySubmittedClaims(UserPrincipal principal) {
        return claimRepository.findByClaimantIdOrderByCreatedAtDesc(principal.getId()).stream()
                .map(c -> dtoMapper.toClaimDto(c, principal.getId(), principal.isAdmin()))
                .toList();
    }

    public List<ClaimDtos.ClaimDto> getClaimsForMyItems(UserPrincipal principal) {
        return claimRepository.findByItemOwnerIdOrderByCreatedAtDesc(principal.getId()).stream()
                .map(c -> dtoMapper.toClaimDto(c, principal.getId(), principal.isAdmin()))
                .toList();
    }

    public List<ClaimDtos.ClaimDto> getClaimsByItem(String itemId, UserPrincipal principal) {
        Item item = itemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found"));
        return claimRepository.findByItemIdOrderByCreatedAtDesc(itemId).stream()
                .filter(c -> principal.isAdmin()
                        || item.getReporterId().equals(principal.getId())
                        || c.getClaimantId().equals(principal.getId()))
                .map(c -> dtoMapper.toClaimDto(c, principal.getId(), principal.isAdmin()))
                .toList();
    }

    public List<DashboardDtos.AuditLogDto> getClaimAuditHistory(String claimId, UserPrincipal principal) {
        Claim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new ResourceNotFoundException("Claim not found"));
        if (!principal.isAdmin()
                && !claim.getClaimantId().equals(principal.getId())
                && !claim.getItemOwnerId().equals(principal.getId())) {
            throw new ForbiddenException("Not authorized to view audit history for this claim");
        }
        return auditLogRepository.findByTargetTypeAndTargetIdOrderByCreatedAtDesc("CLAIM", claimId).stream()
                .map(dtoMapper::toAuditLogDto)
                .toList();
    }
}
