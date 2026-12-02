package com.refind.service;

import com.refind.dto.MessageDtos;
import com.refind.dto.PagedResponse;
import com.refind.exception.BadRequestException;
import com.refind.exception.ForbiddenException;
import com.refind.exception.ResourceNotFoundException;
import com.refind.mapper.DtoMapper;
import com.refind.model.*;
import com.refind.repository.ConversationRepository;
import com.refind.repository.ItemRepository;
import com.refind.repository.MessageRepository;
import com.refind.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;

@Service
public class MessagingService {

    private final ConversationRepository conversationRepository;
    private final MessageRepository messageRepository;
    private final UserRepository userRepository;
    private final ItemRepository itemRepository;
    private final NotificationService notificationService;
    private final DtoMapper dtoMapper;
    private final SimpMessagingTemplate messagingTemplate;

    public MessagingService(
            ConversationRepository conversationRepository,
            MessageRepository messageRepository,
            UserRepository userRepository,
            ItemRepository itemRepository,
            NotificationService notificationService,
            DtoMapper dtoMapper,
            SimpMessagingTemplate messagingTemplate) {
        this.conversationRepository = conversationRepository;
        this.messageRepository = messageRepository;
        this.userRepository = userRepository;
        this.itemRepository = itemRepository;
        this.notificationService = notificationService;
        this.dtoMapper = dtoMapper;
        this.messagingTemplate = messagingTemplate;
    }

    public MessageDtos.ConversationDto startOrGetConversation(String currentUserId, MessageDtos.StartConversationRequest request) {
        if (currentUserId.equals(request.getRecipientId())) {
            throw new BadRequestException("Cannot start a conversation with yourself");
        }
        User currentUser = userRepository.findById(currentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Current user not found"));
        User recipient = userRepository.findById(request.getRecipientId())
                .orElseThrow(() -> new ResourceNotFoundException("Recipient user not found"));

        // Find existing 1-to-1 conversation for this pair (and optional item)
        List<Conversation> existing = conversationRepository
                .findByParticipantIdsContainingOrderByLastMessageAtDesc(currentUserId);
        for (Conversation conv : existing) {
            boolean sameUsers = conv.getParticipantIds().contains(recipient.getId());
            boolean sameItem = Objects.equals(conv.getItemId(), request.getItemId());
            if (sameUsers && sameItem) {
                return dtoMapper.toConversationDto(conv, currentUserId);
            }
        }

        Conversation conv = new Conversation();
        conv.setParticipantIds(List.of(currentUser.getId(), recipient.getId()));
        Map<String, String> names = new HashMap<>();
        names.put(currentUser.getId(), currentUser.getFullName());
        names.put(recipient.getId(), recipient.getFullName());
        conv.setParticipantNames(names);

        if (request.getItemId() != null && !request.getItemId().isBlank()) {
            Item item = itemRepository.findById(request.getItemId())
                    .orElseThrow(() -> new ResourceNotFoundException("Referenced item not found"));
            conv.setItemId(item.getId());
            conv.setItemTitle(item.getTitle());
        }

        Map<String, Integer> unread = new HashMap<>();
        unread.put(currentUser.getId(), 0);
        unread.put(recipient.getId(), 0);
        conv.setUnreadCounts(unread);
        conv.setLastMessageAt(Instant.now());

        Conversation saved = conversationRepository.save(conv);
        return dtoMapper.toConversationDto(saved, currentUserId);
    }

    public List<MessageDtos.ConversationDto> getUserConversations(String userId) {
        return conversationRepository.findByParticipantIdsContainingOrderByLastMessageAtDesc(userId).stream()
                .map(c -> dtoMapper.toConversationDto(c, userId))
                .toList();
    }

    public PagedResponse<MessageDtos.MessageDto> getMessages(String conversationId, String userId, int page, int size) {
        Conversation conv = getAuthorizedConversation(conversationId, userId);
        Page<MessageDtos.MessageDto> result = messageRepository
                .findByConversationIdOrderByCreatedAtAsc(conv.getId(), PageRequest.of(page, size))
                .map(dtoMapper::toMessageDto);
        return PagedResponse.from(result);
    }

    public MessageDtos.MessageDto sendMessage(String conversationId, String senderId, MessageDtos.SendMessageRequest request) {
        Conversation conv = getAuthorizedConversation(conversationId, senderId);
        User sender = userRepository.findById(senderId)
                .orElseThrow(() -> new ResourceNotFoundException("Sender not found"));

        Message msg = new Message();
        msg.setConversationId(conv.getId());
        msg.setSenderId(sender.getId());
        msg.setSenderName(sender.getFullName());
        msg.setContent(request.getContent().trim());
        msg.setAttachmentUrl(request.getAttachmentUrl());
        msg.setReadByUserIds(new HashSet<>(List.of(sender.getId())));

        Message saved = messageRepository.save(msg);

        String preview = saved.getContent().length() > 80
                ? saved.getContent().substring(0, 80) + "..."
                : saved.getContent();
        conv.setLastMessagePreview(preview);
        conv.setLastMessageAt(saved.getCreatedAt() != null ? saved.getCreatedAt() : Instant.now());

        for (String participantId : conv.getParticipantIds()) {
            if (!participantId.equals(senderId)) {
                int prev = conv.getUnreadCounts().getOrDefault(participantId, 0);
                conv.getUnreadCounts().put(participantId, prev + 1);
            }
        }
        conversationRepository.save(conv);

        MessageDtos.MessageDto dto = dtoMapper.toMessageDto(saved);
        messagingTemplate.convertAndSend("/topic/conversations/" + conv.getId(), dto);

        // Notify recipient(s)
        for (String participantId : conv.getParticipantIds()) {
            if (!participantId.equals(senderId)) {
                userRepository.findById(participantId).ifPresent(recipient ->
                        messagingTemplate.convertAndSendToUser(recipient.getEmail(), "/queue/messages", dto));
                notificationService.createAndSend(
                        participantId,
                        NotificationType.NEW_MESSAGE,
                        "New message from " + sender.getFullName(),
                        preview,
                        conv.getId(),
                        "CONVERSATION"
                );
            }
        }

        return dto;
    }

    public void markConversationRead(String conversationId, String userId) {
        Conversation conv = getAuthorizedConversation(conversationId, userId);
        conv.getUnreadCounts().put(userId, 0);
        conversationRepository.save(conv);

        List<Message> messages = messageRepository.findByConversationIdOrderByCreatedAtAsc(conversationId);
        List<Message> updated = new ArrayList<>();
        for (Message m : messages) {
            if (!m.getReadByUserIds().contains(userId)) {
                m.getReadByUserIds().add(userId);
                updated.add(m);
            }
        }
        if (!updated.isEmpty()) {
            messageRepository.saveAll(updated);
            messagingTemplate.convertAndSend("/topic/conversations/" + conversationId + "/read",
                    Map.of("userId", userId, "conversationId", conversationId));
        }
    }

    private Conversation getAuthorizedConversation(String conversationId, String userId) {
        Conversation conv = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new ResourceNotFoundException("Conversation not found"));
        if (!conv.getParticipantIds().contains(userId)) {
            throw new ForbiddenException("You are not a member of this conversation");
        }
        return conv;
    }
}
