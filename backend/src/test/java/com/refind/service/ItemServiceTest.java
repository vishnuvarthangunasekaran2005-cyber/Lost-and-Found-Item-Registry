package com.refind.service;

import com.refind.dto.ItemDtos;
import com.refind.dto.PagedResponse;
import com.refind.exception.ForbiddenException;
import com.refind.mapper.DtoMapper;
import com.refind.model.*;
import com.refind.repository.ItemRepository;
import com.refind.repository.UserRepository;
import com.refind.security.UserPrincipal;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Query;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ItemServiceTest {

    @Mock
    private ItemRepository itemRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private MongoTemplate mongoTemplate;
    @Mock
    private MatchingService matchingService;
    @Mock
    private AuditLogService auditLogService;

    private ItemService itemService;
    private UserPrincipal userA;
    private UserPrincipal userB;

    @BeforeEach
    void setUp() {
        itemService = new ItemService(
                itemRepository, userRepository, mongoTemplate,
                new DtoMapper(), matchingService, auditLogService
        );
        User a = new User();
        a.setId("user-a");
        a.setEmail("a@refind.app");
        a.setFullName("User A");
        a.setRole(Role.USER);
        userA = new UserPrincipal(a);

        User b = new User();
        b.setId("user-b");
        b.setEmail("b@refind.app");
        b.setFullName("User B");
        b.setRole(Role.USER);
        userB = new UserPrincipal(b);
    }

    @Test
    void createItem_savesAndTriggersMatching() {
        User reporter = new User();
        reporter.setId("user-a");
        reporter.setEmail("a@refind.app");
        reporter.setFullName("User A");
        when(userRepository.findById("user-a")).thenReturn(Optional.of(reporter));
        when(itemRepository.save(any(Item.class))).thenAnswer(inv -> {
            Item i = inv.getArgument(0);
            i.setId("item-1");
            return i;
        });
        when(itemRepository.findById("item-1")).thenAnswer(inv -> {
            Item i = new Item();
            i.setId("item-1");
            i.setReporterId("user-a");
            i.setTitle("Lost MacBook");
            i.setPrivateIdentifyingDetails("Serial XYZ");
            i.setStatus(ItemStatus.ACTIVE);
            return Optional.of(i);
        });

        ItemDtos.CreateItemRequest req = new ItemDtos.CreateItemRequest();
        req.setType(ItemType.LOST);
        req.setTitle("Lost MacBook");
        req.setCategory(ItemCategory.ELECTRONICS);
        req.setDescription("Silver MacBook Pro lost at station");
        req.setPrivateIdentifyingDetails("Serial XYZ");
        req.setLocation("Central Station");
        req.setCity("San Francisco");
        req.setIncidentDate(LocalDate.now());

        ItemDtos.ItemDto dto = itemService.createItem(req, userA);

        assertEquals("item-1", dto.getId());
        assertEquals("Serial XYZ", dto.getPrivateIdentifyingDetails());
        verify(matchingService).evaluateMatchesForItem(any(Item.class));
    }

    @Test
    void getItemById_hidesPrivateDetailsFromNonOwner() {
        Item item = new Item();
        item.setId("item-1");
        item.setReporterId("user-a");
        item.setTitle("Wallet");
        item.setPrivateIdentifyingDetails("Contains card ending 4422");
        when(itemRepository.findById("item-1")).thenReturn(Optional.of(item));

        ItemDtos.ItemDto dtoForOther = itemService.getItemById("item-1", "user-b", false);
        assertNull(dtoForOther.getPrivateIdentifyingDetails());

        ItemDtos.ItemDto dtoForOwner = itemService.getItemById("item-1", "user-a", false);
        assertEquals("Contains card ending 4422", dtoForOwner.getPrivateIdentifyingDetails());
    }

    @Test
    void closeItem_nonOwnerThrowsForbidden() {
        Item item = new Item();
        item.setId("item-1");
        item.setReporterId("user-a");
        item.setStatus(ItemStatus.ACTIVE);
        when(itemRepository.findById("item-1")).thenReturn(Optional.of(item));

        assertThrows(ForbiddenException.class, () -> itemService.closeItem("item-1", userB));
    }

    @Test
    void searchItems_returnsPaginatedResults() {
        Item item = new Item();
        item.setId("item-1");
        item.setReporterId("user-a");
        item.setTitle("Black Backpack");
        item.setStatus(ItemStatus.ACTIVE);
        item.setType(ItemType.LOST);
        item.setCategory(ItemCategory.WALLETS_BAGS);

        when(mongoTemplate.count(any(Query.class), eq(Item.class))).thenReturn(1L);
        when(mongoTemplate.find(any(Query.class), eq(Item.class))).thenReturn(List.of(item));

        PagedResponse<ItemDtos.ItemDto> page = itemService.searchItems(
                "Backpack", ItemType.LOST, null, null, null, null, null,
                "createdAt", "desc", 0, 10, null, false
        );

        assertEquals(1, page.getTotalElements());
        assertEquals("Black Backpack", page.getContent().get(0).getTitle());
    }
}
