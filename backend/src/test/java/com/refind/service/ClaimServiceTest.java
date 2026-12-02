package com.refind.service;

import com.refind.dto.ClaimDtos;
import com.refind.exception.ForbiddenException;
import com.refind.mapper.DtoMapper;
import com.refind.model.*;
import com.refind.repository.AuditLogRepository;
import com.refind.repository.ClaimRepository;
import com.refind.repository.ItemRepository;
import com.refind.security.UserPrincipal;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ClaimServiceTest {

    @Mock
    private ClaimRepository claimRepository;
    @Mock
    private ItemRepository itemRepository;
    @Mock
    private AuditLogRepository auditLogRepository;
    @Mock
    private NotificationService notificationService;
    @Mock
    private AuditLogService auditLogService;

    private ClaimService claimService;
    private UserPrincipal claimant;
    private UserPrincipal owner;
    private UserPrincipal stranger;

    @BeforeEach
    void setUp() {
        claimService = new ClaimService(
                claimRepository, itemRepository, auditLogRepository,
                new DtoMapper(), notificationService, auditLogService
        );
        claimant = makePrincipal("user-a", "a@refind.app", "Alice");
        owner = makePrincipal("user-b", "b@refind.app", "Bob");
        stranger = makePrincipal("user-c", "c@refind.app", "Eve");
    }

    private UserPrincipal makePrincipal(String id, String email, String name) {
        User u = new User();
        u.setId(id);
        u.setEmail(email);
        u.setFullName(name);
        u.setRole(Role.USER);
        return new UserPrincipal(u);
    }

    @Test
    void reviewClaim_approveTransitionsItemToClaimed() {
        Claim claim = new Claim();
        claim.setId("claim-1");
        claim.setItemId("item-1");
        claim.setItemOwnerId("user-b");
        claim.setClaimantId("user-a");
        claim.setStatus(ClaimStatus.PENDING);

        Item item = new Item();
        item.setId("item-1");
        item.setReporterId("user-b");
        item.setTitle("MacBook Pro");
        item.setStatus(ItemStatus.MATCHED);

        when(claimRepository.findById("claim-1")).thenReturn(Optional.of(claim));
        when(itemRepository.findById("item-1")).thenReturn(Optional.of(item));
        when(claimRepository.save(any(Claim.class))).thenAnswer(inv -> inv.getArgument(0));

        ClaimDtos.ReviewClaimRequest req = new ClaimDtos.ReviewClaimRequest();
        req.setApproved(true);
        req.setReviewNotes("Verified serial number");

        ClaimDtos.ClaimDto result = claimService.reviewClaim("claim-1", req, owner);

        assertEquals(ClaimStatus.APPROVED, result.getStatus());
        assertEquals(ItemStatus.CLAIMED, item.getStatus());
        verify(notificationService).createAndSend(eq("user-a"), eq(NotificationType.CLAIM_APPROVED), any(), any(), eq("claim-1"), eq("CLAIM"));
    }

    @Test
    void reviewClaim_nonOwnerThrowsForbidden() {
        Claim claim = new Claim();
        claim.setId("claim-1");
        claim.setItemOwnerId("user-b");
        claim.setStatus(ClaimStatus.PENDING);

        when(claimRepository.findById("claim-1")).thenReturn(Optional.of(claim));

        ClaimDtos.ReviewClaimRequest req = new ClaimDtos.ReviewClaimRequest();
        req.setApproved(true);

        assertThrows(ForbiddenException.class, () -> claimService.reviewClaim("claim-1", req, stranger));
    }

    @Test
    void privateEvidence_hiddenFromUnauthorizedViewer() {
        Claim claim = new Claim();
        claim.setId("claim-1");
        claim.setItemId("item-1");
        claim.setItemOwnerId("user-b");
        claim.setClaimantId("user-a");
        claim.setPrivateEvidenceUrls(List.of("/uploads/evidence/receipt.jpg"));

        Item item = new Item();
        item.setId("item-1");
        item.setReporterId("user-b");

        when(itemRepository.findById("item-1")).thenReturn(Optional.of(item));
        when(claimRepository.findByItemIdOrderByCreatedAtDesc("item-1")).thenReturn(List.of(claim));

        assertTrue(claimService.getClaimsByItem("item-1", stranger).isEmpty());
        assertEquals(1, claimService.getClaimsByItem("item-1", owner).get(0).getPrivateEvidenceUrls().size());
        assertEquals(1, claimService.getClaimsByItem("item-1", claimant).get(0).getPrivateEvidenceUrls().size());
    }
}
