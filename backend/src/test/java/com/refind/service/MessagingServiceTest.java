package com.refind.service;

import com.refind.dto.MessageDtos;
import com.refind.exception.ForbiddenException;
import com.refind.mapper.DtoMapper;
import com.refind.model.Conversation;
import com.refind.model.Message;
import com.refind.model.User;
import com.refind.repository.ConversationRepository;
import com.refind.repository.ItemRepository;
import com.refind.repository.MessageRepository;
import com.refind.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.messaging.simp.SimpMessagingTemplate;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MessagingServiceTest {

    @Mock
    private ConversationRepository conversationRepository;
    @Mock
    private MessageRepository messageRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private ItemRepository itemRepository;
    @Mock
    private NotificationService notificationService;
    @Mock
    private SimpMessagingTemplate messagingTemplate;

    private MessagingService messagingService;

    @BeforeEach
    void setUp() {
        messagingService = new MessagingService(
                conversationRepository, messageRepository, userRepository,
                itemRepository, notificationService, new DtoMapper(), messagingTemplate
        );
    }

    @Test
    void sendMessage_nonMemberThrowsForbidden() {
        Conversation conv = new Conversation();
        conv.setId("conv-1");
        conv.setParticipantIds(List.of("user-a", "user-b"));
        when(conversationRepository.findById("conv-1")).thenReturn(Optional.of(conv));

        MessageDtos.SendMessageRequest req = new MessageDtos.SendMessageRequest();
        req.setContent("Hello");

        assertThrows(ForbiddenException.class, () -> messagingService.sendMessage("conv-1", "user-c", req));
    }

    @Test
    void sendMessage_deliversAndIncrementsUnread() {
        Conversation conv = new Conversation();
        conv.setId("conv-1");
        conv.setParticipantIds(List.of("user-a", "user-b"));

        User userA = new User();
        userA.setId("user-a");
        userA.setFullName("Alice");

        User userB = new User();
        userB.setId("user-b");
        userB.setEmail("b@refind.app");

        when(conversationRepository.findById("conv-1")).thenReturn(Optional.of(conv));
        when(userRepository.findById("user-a")).thenReturn(Optional.of(userA));
        when(userRepository.findById("user-b")).thenReturn(Optional.of(userB));
        when(messageRepository.save(any(Message.class))).thenAnswer(inv -> {
            Message m = inv.getArgument(0);
            m.setId("msg-1");
            return m;
        });

        MessageDtos.SendMessageRequest req = new MessageDtos.SendMessageRequest();
        req.setContent("Hi, I think you found my laptop!");

        MessageDtos.MessageDto dto = messagingService.sendMessage("conv-1", "user-a", req);

        assertEquals("msg-1", dto.getId());
        assertEquals(1, conv.getUnreadCounts().get("user-b"));
        verify(messagingTemplate).convertAndSend(eq("/topic/conversations/conv-1"), any(MessageDtos.MessageDto.class));
    }
}
