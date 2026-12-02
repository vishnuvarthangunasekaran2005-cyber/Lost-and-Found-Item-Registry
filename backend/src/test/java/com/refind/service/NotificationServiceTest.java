package com.refind.service;

import com.refind.exception.ForbiddenException;
import com.refind.mapper.DtoMapper;
import com.refind.model.Notification;
import com.refind.model.NotificationType;
import com.refind.model.User;
import com.refind.repository.NotificationRepository;
import com.refind.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.messaging.simp.SimpMessagingTemplate;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class NotificationServiceTest {

    @Mock
    private NotificationRepository notificationRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private SimpMessagingTemplate messagingTemplate;
    @Mock
    private EmailService emailService;

    private NotificationService notificationService;

    @BeforeEach
    void setUp() {
        notificationService = new NotificationService(
                notificationRepository, userRepository, new DtoMapper(), messagingTemplate, emailService
        );
    }

    @Test
    void createAndSend_persistsAndPushesRealtime() {
        User user = new User();
        user.setId("user-a");
        user.setEmail("a@refind.app");
        when(userRepository.findById("user-a")).thenReturn(Optional.of(user));
        when(notificationRepository.save(any(Notification.class))).thenAnswer(inv -> {
            Notification n = inv.getArgument(0);
            n.setId("notif-1");
            return n;
        });

        var dto = notificationService.createAndSend(
                "user-a", NotificationType.POTENTIAL_MATCH, "Match!", "Found match", "m-1", "MATCH"
        );

        assertEquals("notif-1", dto.getId());
        assertFalse(dto.isRead());
        verify(messagingTemplate).convertAndSendToUser(eq("a@refind.app"), eq("/queue/notifications"), any());
    }

    @Test
    void markAsRead_otherUserThrowsForbidden() {
        Notification n = new Notification();
        n.setId("notif-1");
        n.setUserId("user-a");
        when(notificationRepository.findById("notif-1")).thenReturn(Optional.of(n));

        assertThrows(ForbiddenException.class, () -> notificationService.markAsRead("notif-1", "user-b"));
    }
}
