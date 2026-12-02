package com.refind.service;

import com.refind.dto.ClaimDtos;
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

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class RecoveryWorkflowTest {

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

    @BeforeEach
    void setUp() {
        claimService = new ClaimService(
                claimRepository, itemRepository, auditLogRepository,
                new DtoMapper(), notificationService, auditLogService
        );
    }

    @Test
    void dualPartyHandover_transitionsClaimedToRecovered() {
        User uA = new User();
        uA.setId("user-a");
        uA.setEmail("a@refind.app");
        uA.setFullName("Alice");
        uA.setRole(Role.USER);
        UserPrincipal userA = new UserPrincipal(uA);

        User uB = new User();
        uB.setId("user-b");
        uB.setEmail("b@refind.app");
        uB.setFullName("Bob");
        uB.setRole(Role.USER);
        UserPrincipal userB = new UserPrincipal(uB);

        Item foundItem = new Item();
        foundItem.setId("found-1");
        foundItem.setReporterId("user-b");
        foundItem.setTitle("MacBook Pro 14");
        foundItem.setStatus(ItemStatus.CLAIMED);

        Claim claim = new Claim();
        claim.setId("claim-1");
        claim.setItemId("found-1");
        claim.setItemOwnerId("user-b");
        claim.setClaimantId("user-a");
        claim.setStatus(ClaimStatus.APPROVED);

        when(claimRepository.findById("claim-1")).thenReturn(Optional.of(claim));
        when(itemRepository.findById("found-1")).thenReturn(Optional.of(foundItem));
        when(claimRepository.save(any(Claim.class))).thenAnswer(inv -> inv.getArgument(0));
        when(itemRepository.save(any(Item.class))).thenAnswer(inv -> inv.getArgument(0));

        // 1. User A (claimant) confirms handover -> item remains CLAIMED
        ClaimDtos.ClaimDto afterA = claimService.confirmHandover("claim-1", userA);
        assertTrue(afterA.isClaimantHandoverConfirmed());
        assertFalse(afterA.isOwnerHandoverConfirmed());
        assertEquals(ItemStatus.CLAIMED, foundItem.getStatus());

        // 2. User B (finder/owner) confirms handover -> item transitions to RECOVERED
        ClaimDtos.ClaimDto afterB = claimService.confirmHandover("claim-1", userB);
        assertTrue(afterB.isClaimantHandoverConfirmed());
        assertTrue(afterB.isOwnerHandoverConfirmed());
        assertEquals(ClaimStatus.HANDOVER_CONFIRMED, afterB.getStatus());
        assertEquals(ItemStatus.RECOVERED, foundItem.getStatus());
        assertNotNull(foundItem.getRecoveredAt());
    }
}
