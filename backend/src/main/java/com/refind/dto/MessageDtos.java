package com.refind.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Set;

public class MessageDtos {

    public static class StartConversationRequest {
        @NotBlank(message = "Recipient user ID is required")
        private String recipientId;
        private String itemId;

        public String getRecipientId() { return recipientId; }
        public void setRecipientId(String recipientId) { this.recipientId = recipientId; }
        public String getItemId() { return itemId; }
        public void setItemId(String itemId) { this.itemId = itemId; }
    }

    public static class SendMessageRequest {
        @NotBlank(message = "Message content is required")
        @Size(max = 2000, message = "Message cannot exceed 2000 characters")
        private String content;
        private String attachmentUrl;

        public String getContent() { return content; }
        public void setContent(String content) { this.content = content; }
        public String getAttachmentUrl() { return attachmentUrl; }
        public void setAttachmentUrl(String attachmentUrl) { this.attachmentUrl = attachmentUrl; }
    }

    public static class ConversationDto {
        private String id;
        private List<String> participantIds;
        private Map<String, String> participantNames;
        private String itemId;
        private String itemTitle;
        private String lastMessagePreview;
        private Instant lastMessageAt;
        private int unreadCount;

        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
        public List<String> getParticipantIds() { return participantIds; }
        public void setParticipantIds(List<String> participantIds) { this.participantIds = participantIds; }
        public Map<String, String> getParticipantNames() { return participantNames; }
        public void setParticipantNames(Map<String, String> participantNames) { this.participantNames = participantNames; }
        public String getItemId() { return itemId; }
        public void setItemId(String itemId) { this.itemId = itemId; }
        public String getItemTitle() { return itemTitle; }
        public void setItemTitle(String itemTitle) { this.itemTitle = itemTitle; }
        public String getLastMessagePreview() { return lastMessagePreview; }
        public void setLastMessagePreview(String lastMessagePreview) { this.lastMessagePreview = lastMessagePreview; }
        public Instant getLastMessageAt() { return lastMessageAt; }
        public void setLastMessageAt(Instant lastMessageAt) { this.lastMessageAt = lastMessageAt; }
        public int getUnreadCount() { return unreadCount; }
        public void setUnreadCount(int unreadCount) { this.unreadCount = unreadCount; }
    }

    public static class MessageDto {
        private String id;
        private String conversationId;
        private String senderId;
        private String senderName;
        private String content;
        private String attachmentUrl;
        private Set<String> readByUserIds;
        private Instant createdAt;

        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
        public String getConversationId() { return conversationId; }
        public void setConversationId(String conversationId) { this.conversationId = conversationId; }
        public String getSenderId() { return senderId; }
        public void setSenderId(String senderId) { this.senderId = senderId; }
        public String getSenderName() { return senderName; }
        public void setSenderName(String senderName) { this.senderName = senderName; }
        public String getContent() { return content; }
        public void setContent(String content) { this.content = content; }
        public String getAttachmentUrl() { return attachmentUrl; }
        public void setAttachmentUrl(String attachmentUrl) { this.attachmentUrl = attachmentUrl; }
        public Set<String> getReadByUserIds() { return readByUserIds; }
        public void setReadByUserIds(Set<String> readByUserIds) { this.readByUserIds = readByUserIds; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }
}
