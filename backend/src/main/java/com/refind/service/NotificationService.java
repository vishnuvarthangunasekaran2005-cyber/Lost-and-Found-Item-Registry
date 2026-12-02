package com.refind.service;

import com.refind.dto.NotificationDtos;
import com.refind.dto.PagedResponse;
import com.refind.exception.ForbiddenException;
import com.refind.exception.ResourceNotFoundException;
import com.refind.mapper.DtoMapper;
import com.refind.model.Notification;
import com.refind.model.NotificationType;
import com.refind.model.User;
import com.refind.repository.NotificationRepository;
import com.refind.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final DtoMapper dtoMapper;
    private final SimpMessagingTemplate messagingTemplate;
    private final EmailService emailService;

    public NotificationService(
            NotificationRepository notificationRepository,
            UserRepository userRepository,
            DtoMapper dtoMapper,
            SimpMessagingTemplate messagingTemplate,
            EmailService emailService) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
        this.dtoMapper = dtoMapper;
        this.messagingTemplate = messagingTemplate;
        this.emailService = emailService;
    }

    public NotificationDtos.NotificationDto createAndSend(
            String userId,
            NotificationType type,
            String title,
            String message,
            String referenceId,
            String referenceType) {

        Notification notification = new Notification();
        notification.setUserId(userId);
        notification.setType(type);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setReferenceId(referenceId);
        notification.setReferenceType(referenceType);
        notification.setRead(false);

        Notification saved = notificationRepository.save(notification);
        NotificationDtos.NotificationDto dto = dtoMapper.toNotificationDto(saved);

        userRepository.findById(userId).ifPresent(user -> {
            messagingTemplate.convertAndSendToUser(user.getEmail(), "/queue/notifications", dto);
            if (type == NotificationType.POTENTIAL_MATCH || type == NotificationType.CLAIM_APPROVED) {
                emailService.sendNotificationEmail(user.getEmail(), "ReFind: " + title, message);
            }
        });

        return dto;
    }

    public PagedResponse<NotificationDtos.NotificationDto> getUserNotifications(String userId, int page, int size) {
        Page<NotificationDtos.NotificationDto> result = notificationRepository
                .findByUserIdOrderByCreatedAtDesc(userId, PageRequest.of(page, size))
                .map(dtoMapper::toNotificationDto);
        return PagedResponse.from(result);
    }

    public long getUnreadCount(String userId) {
        return notificationRepository.countByUserIdAndReadFalse(userId);
    }

    public NotificationDtos.NotificationDto markAsRead(String notificationId, String userId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));
        if (!notification.getUserId().equals(userId)) {
            throw new ForbiddenException("Cannot modify another user's notification");
        }
        notification.setRead(true);
        return dtoMapper.toNotificationDto(notificationRepository.save(notification));
    }

    public void markAllAsRead(String userId) {
        List<Notification> unread = notificationRepository.findByUserIdAndReadFalse(userId);
        unread.forEach(n -> n.setRead(true));
        notificationRepository.saveAll(unread);
    }
}
