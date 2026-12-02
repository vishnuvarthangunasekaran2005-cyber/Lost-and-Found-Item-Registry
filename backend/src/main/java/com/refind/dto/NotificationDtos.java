package com.refind.dto;

import com.refind.model.NotificationType;

import java.time.Instant;

public class NotificationDtos {

    public static class NotificationDto {
        private String id;
        private NotificationType type;
        private String title;
        private String message;
        private String referenceId;
        private String referenceType;
        private boolean read;
        private Instant createdAt;

        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
        public NotificationType getType() { return type; }
        public void setType(NotificationType type) { this.type = type; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
        public String getReferenceId() { return referenceId; }
        public void setReferenceId(String referenceId) { this.referenceId = referenceId; }
        public String getReferenceType() { return referenceType; }
        public void setReferenceType(String referenceType) { this.referenceType = referenceType; }
        public boolean isRead() { return read; }
        public void setRead(boolean read) { this.read = read; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }
}
