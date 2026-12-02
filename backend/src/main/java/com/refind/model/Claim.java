package com.refind.model;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "claims")
@CompoundIndex(name = "item_claimant_idx", def = "{'itemId': 1, 'claimantId': 1}")
public class Claim {

    @Id
    private String id;

    @Indexed
    private String itemId;

    private String itemTitle;

    @Indexed
    private String itemOwnerId;

    @Indexed
    private String claimantId;

    private String claimantName;

    private String matchId;

    private ClaimStatus status = ClaimStatus.PENDING;

    private String ownershipProofDescription;

    private String verificationAnswer;

    // Private evidence URLs restricted to claimant, item owner, and ADMIN
    private List<String> privateEvidenceUrls = new ArrayList<>();

    private String reviewNotes;

    private Instant reviewedAt;

    private boolean claimantHandoverConfirmed = false;
    private Instant claimantHandoverAt;

    private boolean ownerHandoverConfirmed = false;
    private Instant ownerHandoverAt;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

    public Claim() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getItemId() { return itemId; }
    public void setItemId(String itemId) { this.itemId = itemId; }

    public String getItemTitle() { return itemTitle; }
    public void setItemTitle(String itemTitle) { this.itemTitle = itemTitle; }

    public String getItemOwnerId() { return itemOwnerId; }
    public void setItemOwnerId(String itemOwnerId) { this.itemOwnerId = itemOwnerId; }

    public String getClaimantId() { return claimantId; }
    public void setClaimantId(String claimantId) { this.claimantId = claimantId; }

    public String getClaimantName() { return claimantName; }
    public void setClaimantName(String claimantName) { this.claimantName = claimantName; }

    public String getMatchId() { return matchId; }
    public void setMatchId(String matchId) { this.matchId = matchId; }

    public ClaimStatus getStatus() { return status; }
    public void setStatus(ClaimStatus status) { this.status = status; }

    public String getOwnershipProofDescription() { return ownershipProofDescription; }
    public void setOwnershipProofDescription(String ownershipProofDescription) { this.ownershipProofDescription = ownershipProofDescription; }

    public String getVerificationAnswer() { return verificationAnswer; }
    public void setVerificationAnswer(String verificationAnswer) { this.verificationAnswer = verificationAnswer; }

    public List<String> getPrivateEvidenceUrls() { return privateEvidenceUrls; }
    public void setPrivateEvidenceUrls(List<String> privateEvidenceUrls) {
        this.privateEvidenceUrls = privateEvidenceUrls != null ? privateEvidenceUrls : new ArrayList<>();
    }

    public String getReviewNotes() { return reviewNotes; }
    public void setReviewNotes(String reviewNotes) { this.reviewNotes = reviewNotes; }

    public Instant getReviewedAt() { return reviewedAt; }
    public void setReviewedAt(Instant reviewedAt) { this.reviewedAt = reviewedAt; }

    public boolean isClaimantHandoverConfirmed() { return claimantHandoverConfirmed; }
    public void setClaimantHandoverConfirmed(boolean claimantHandoverConfirmed) { this.claimantHandoverConfirmed = claimantHandoverConfirmed; }

    public Instant getClaimantHandoverAt() { return claimantHandoverAt; }
    public void setClaimantHandoverAt(Instant claimantHandoverAt) { this.claimantHandoverAt = claimantHandoverAt; }

    public boolean isOwnerHandoverConfirmed() { return ownerHandoverConfirmed; }
    public void setOwnerHandoverConfirmed(boolean ownerHandoverConfirmed) { this.ownerHandoverConfirmed = ownerHandoverConfirmed; }

    public Instant getOwnerHandoverAt() { return ownerHandoverAt; }
    public void setOwnerHandoverAt(Instant ownerHandoverAt) { this.ownerHandoverAt = ownerHandoverAt; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
