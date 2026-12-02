package com.refind.model;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.index.TextIndexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "items")
@CompoundIndex(name = "type_status_category_idx", def = "{'type': 1, 'status': 1, 'category': 1}")
public class Item {

    @Id
    private String id;

    @Indexed
    private String reporterId;

    private String reporterName;

    @Indexed
    private ItemType type;

    @Indexed
    private ItemStatus status = ItemStatus.ACTIVE;

    @TextIndexed(weight = 3)
    private String title;

    @Indexed
    private ItemCategory category;

    @TextIndexed(weight = 2)
    private String description;

    // Sensitive identifying details kept private to reporter & authorized claim verification
    private String privateIdentifyingDetails;

    private String verificationQuestion;

    private String location;

    @Indexed
    private String city;

    private LocalDate incidentDate;

    private String approximateTime;

    private List<String> imageUrls = new ArrayList<>();

    private boolean flagged = false;

    private String flagReason;

    private boolean ownerHandoverConfirmed = false;
    private Instant ownerHandoverAt;

    private boolean finderHandoverConfirmed = false;
    private Instant finderHandoverAt;

    private Instant recoveredAt;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

    public Item() {}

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
    public void setImageUrls(List<String> imageUrls) { this.imageUrls = imageUrls != null ? imageUrls : new ArrayList<>(); }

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
