package com.refind.service;

import com.refind.mapper.DtoMapper;
import com.refind.model.*;
import com.refind.repository.ItemRepository;
import com.refind.repository.MatchRecordRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MatchingServiceTest {

    @Mock
    private ItemRepository itemRepository;
    @Mock
    private MatchRecordRepository matchRecordRepository;
    @Mock
    private NotificationService notificationService;
    @Mock
    private AuditLogService auditLogService;

    private MatchingService matchingService;

    @BeforeEach
    void setUp() {
        matchingService = new MatchingService(
                itemRepository, matchRecordRepository, notificationService,
                auditLogService, new DtoMapper(),
                0.30, 0.25, 0.20, 0.25, 45.0, 70.0
        );
    }

    @Test
    void evaluateMatches_createsMatchAndNotifiesOnStrongMatch() {
        Item lost = new Item();
        lost.setId("lost-1");
        lost.setReporterId("user-a");
        lost.setType(ItemType.LOST);
        lost.setStatus(ItemStatus.ACTIVE);
        lost.setCategory(ItemCategory.ELECTRONICS);
        lost.setTitle("Silver MacBook Pro 14");
        lost.setDescription("Silver MacBook Pro 14 in charcoal sleeve near Gate 4");
        lost.setCity("San Francisco");
        lost.setLocation("Transit Center Gate 4");
        lost.setIncidentDate(LocalDate.now());

        Item found = new Item();
        found.setId("found-1");
        found.setReporterId("user-b");
        found.setType(ItemType.FOUND);
        found.setStatus(ItemStatus.ACTIVE);
        found.setCategory(ItemCategory.ELECTRONICS);
        found.setTitle("MacBook Pro 14 Silver");
        found.setDescription("Found silver MacBook Pro 14 inside charcoal sleeve at Gate 4");
        found.setCity("San Francisco");
        found.setLocation("Transit Center Gate 4");
        found.setIncidentDate(LocalDate.now());

        when(itemRepository.findByTypeAndStatusIn(eq(ItemType.LOST), any())).thenReturn(List.of(lost));
        when(matchRecordRepository.findByLostItemIdAndFoundItemId("lost-1", "found-1")).thenReturn(Optional.empty());
        when(matchRecordRepository.save(any(MatchRecord.class))).thenAnswer(inv -> {
            MatchRecord m = inv.getArgument(0);
            m.setId("match-1");
            return m;
        });

        List<MatchRecord> matches = matchingService.evaluateMatchesForItem(found);

        assertEquals(1, matches.size());
        assertTrue(matches.get(0).getScorePercentage() >= 70.0);
        assertFalse(matches.get(0).getReasons().isEmpty());
        verify(notificationService, times(2)).createAndSend(
                anyString(), eq(NotificationType.POTENTIAL_MATCH), anyString(), anyString(), eq("match-1"), eq("MATCH")
        );
    }

    @Test
    void evaluateMatches_preventsDuplicateMatch() {
        Item lost = new Item();
        lost.setId("lost-1");
        lost.setReporterId("user-a");
        lost.setType(ItemType.LOST);
        lost.setStatus(ItemStatus.MATCHED);

        Item found = new Item();
        found.setId("found-1");
        found.setReporterId("user-b");
        found.setType(ItemType.FOUND);
        found.setStatus(ItemStatus.MATCHED);

        when(itemRepository.findByTypeAndStatusIn(eq(ItemType.LOST), any())).thenReturn(List.of(lost));
        when(matchRecordRepository.findByLostItemIdAndFoundItemId("lost-1", "found-1"))
                .thenReturn(Optional.of(new MatchRecord()));

        List<MatchRecord> matches = matchingService.evaluateMatchesForItem(found);
        assertTrue(matches.isEmpty());
        verify(matchRecordRepository, never()).save(any());
    }
}
