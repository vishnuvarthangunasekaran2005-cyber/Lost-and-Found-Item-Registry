package com.refind.dto;

import com.refind.model.ItemCategory;
import com.refind.model.ItemStatus;
import com.refind.model.ItemType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public class ItemDtos {

    public static class CreateItemRequest {
        @NotNull(message = "Item type (LOST or FOUND) is required")
        private ItemType type;

        @NotBlank(message = "Title is required")
        @Size(min = 3, max = 120, message = "Title must be between 3 and 120 characters")
        private String title;

        @NotNull(message = "Category is required")
        private ItemCategory category;

        @NotBlank(message = "Description is required")
        @Size(min = 10, max = 2000, message = "Description must be between 10 and 2000 characters")
        private String description;

        @Size(max = 1000, message = "Private identifying details cannot exceed 1000 characters")
        private String privateIdentifyingDetails;

        @Size(max = 300, message = "Verification question cannot exceed 300 characters")
        private String verificationQuestion;

        @NotBlank(message = "Location is required")
        @Size(max = 200, message = "Location cannot exceed 200 characters")
        private String location;

        @NotBlank(message = "City is required")
        @Size(max = 100, message = "City cannot exceed 100 characters")
        private String city;

        @NotNull(message = "Incident date is required")
        private LocalDate incidentDate;

        @Size(max = 40)
        private String approximateTime;

        private List<String> imageUrls;

        public ItemType getType() { return type; }
        public void setType(ItemType type) { this.type = type; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public ItemCategory getCategory() { return category; }
        public void setCategory(ItemCategory category) { this.category = category; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getPrivateIdentifyingDetails() { return privateIdentifyingDetails; }
        public void setPrivateIdentifyingDetails(String privateIdentifyingDetails) { this.privateIdentifyingDetails = privateIdentifyingDetails; }
        public String getVerificationQuestion() { return verificationQuestion; }
        public void setVerificationQuestion(String verificationQuestion) { this.verificationQuestion = verificationQuestion; }
        public String getLocation() { return location; }
        public void setLocation(String location) { this.location = location; }
        public String getCity() { return city; }
        public void setCity(String city) { this.city = city; }
        public LocalDate getIncidentDate() { return incidentDate; }
        public void setIncidentDate(LocalDate incidentDate) { this.incidentDate = incidentDate; }
        public String getApproximateTime() { return approximateTime; }
        public void setApproximateTime(String approximateTime) { this.approximateTime = approximateTime; }
        public List<String> getImageUrls() { return imageUrls; }
        public void setImageUrls(List<String> imageUrls) { this.imageUrls = imageUrls; }
    }

    public static class UpdateItemRequest {
        @Size(min = 3, max = 120, message = "Title must be between 3 and 120 characters")
        private String title;

        private ItemCategory category;

        @Size(min = 10, max = 2000, message = "Description must be between 10 and 2000 characters")
        private String description;

        @Size(max = 1000)
        private String privateIdentifyingDetails;

        @Size(max = 300)
        private String verificationQuestion;

        @Size(max = 200)
        private String location;

        @Size(max = 100)
        private String city;

        private LocalDate incidentDate;

        @Size(max = 40)
        private String approximateTime;

        private List<String> imageUrls;

        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public ItemCategory getCategory() { return category; }
        public void setCategory(ItemCategory category) { this.category = category; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getPrivateIdentifyingDetails() { return privateIdentifyingDetails; }
        public void setPrivateIdentifyingDetails(String privateIdentifyingDetails) { this.privateIdentifyingDetails = privateIdentifyingDetails; }
        public String getVerificationQuestion() { return verificationQuestion; }
        public void setVerificationQuestion(String verificationQuestion) { this.verificationQuestion = verificationQuestion; }
        public String getLocation() { return location; }
        public void setLocation(String location) { this.location = location; }
        public String getCity() { return city; }
        public void setCity(String city) { this.city = city; }
        public LocalDate getIncidentDate() { return incidentDate; }
        public void setIncidentDate(LocalDate incidentDate) { this.incidentDate = incidentDate; }
        public String getApproximateTime() { return approximateTime; }
        public void setApproximateTime(String approximateTime) { this.approximateTime = approximateTime; }
        public List<String> getImageUrls() { return imageUrls; }
        public void setImageUrls(List<String> imageUrls) { this.imageUrls = imageUrls; }
    }

    public static class ItemDto {
        private String id;
        private String reporterId;
        private String reporterName;
        private ItemType type;
        private ItemStatus status;
        private String title;
        private ItemCategory category;
        private String description;
        // Populated only for item owner or ADMIN
        private String privateIdentifyingDetails;
        private String verificationQuestion;
        private String location;
        private String city;
        private LocalDate incidentDate;
        private String approximateTime;
        private List<String> imageUrls;
        private boolean flagged;
        private String flagReason;
        private boolean ownerHandoverConfirmed;
        private Instant ownerHandoverAt;
        private boolean finderHandoverConfirmed;
        private Instant finderHandoverAt;
        private Instant recoveredAt;
        private Instant createdAt;
        private Instant updatedAt;

        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
        public String getReporterId() { return reporterId; }
        public void setReporterId(String reporterId) { this.reporterId = reporterId; }
        public String getReporterName() { return reporterName; }
        public void setReporterName(String reporterName) { this.reporterName = reporterName; }
        public ItemType getType() { return type; }
        public void setType(ItemType type) { this.type = type; }
        public ItemStatus getStatus() { return status; }
        public void setStatus(ItemStatus status) { this.status = status; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public ItemCategory getCategory() { return category; }
        public void setCategory(ItemCategory category) { this.category = category; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getPrivateIdentifyingDetails() { return privateIdentifyingDetails; }
        public void setPrivateIdentifyingDetails(String privateIdentifyingDetails) { this.privateIdentifyingDetails = privateIdentifyingDetails; }
        public String getVerificationQuestion() { return verificationQuestion; }
        public void setVerificationQuestion(String verificationQuestion) { this.verificationQuestion = verificationQuestion; }
        public String getLocation() { return location; }
        public void setLocation(String location) { this.location = location; }
        public String getCity() { return city; }
        public void setCity(String city) { this.city = city; }
        public LocalDate getIncidentDate() { return incidentDate; }
        public void setIncidentDate(LocalDate incidentDate) { this.incidentDate = incidentDate; }
        public String getApproximateTime() { return approximateTime; }
        public void setApproximateTime(String approximateTime) { this.approximateTime = approximateTime; }
        public List<String> getImageUrls() { return imageUrls; }
        public void setImageUrls(List<String> imageUrls) { this.imageUrls = imageUrls; }
        public boolean isFlagged() { return flagged; }
        public void setFlagged(boolean flagged) { this.flagged = flagged; }
        public String getFlagReason() { return flagReason; }
        public void setFlagReason(String flagReason) { this.flagReason = flagReason; }
        public boolean isOwnerHandoverConfirmed() { return ownerHandoverConfirmed; }
        public void setOwnerHandoverConfirmed(boolean ownerHandoverConfirmed) { this.ownerHandoverConfirmed = ownerHandoverConfirmed; }
        public Instant getOwnerHandoverAt() { return ownerHandoverAt; }
        public void setOwnerHandoverAt(Instant ownerHandoverAt) { this.ownerHandoverAt = ownerHandoverAt; }
        public boolean isFinderHandoverConfirmed() { return finderHandoverConfirmed; }
        public void setFinderHandoverConfirmed(boolean finderHandoverConfirmed) { this.finderHandoverConfirmed = finderHandoverConfirmed; }
        public Instant getFinderHandoverAt() { return finderHandoverAt; }
        public void setFinderHandoverAt(Instant finderHandoverAt) { this.finderHandoverAt = finderHandoverAt; }
        public Instant getRecoveredAt() { return recoveredAt; }
        public void setRecoveredAt(Instant recoveredAt) { this.recoveredAt = recoveredAt; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
        public Instant getUpdatedAt() { return updatedAt; }
        public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
    }
}
