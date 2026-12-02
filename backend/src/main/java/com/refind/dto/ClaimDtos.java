package com.refind.dto;

import com.refind.model.ClaimStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;

public class ClaimDtos {

    public static class CreateClaimRequest {
        @NotBlank(message = "Item ID is required")
        private String itemId;

        private String matchId;

        @NotBlank(message = "Ownership proof description is required")
        @Size(min = 10, max = 1500, message = "Ownership proof must be between 10 and 1500 characters")
        private String ownershipProofDescription;

        @Size(max = 500)
        private String verificationAnswer;

        private List<String> privateEvidenceUrls;

        public String getItemId() { return itemId; }
        public void setItemId(String itemId) { this.itemId = itemId; }
        public String getMatchId() { return matchId; }
        public void setMatchId(String matchId) { this.matchId = matchId; }
        public String getOwnershipProofDescription() { return ownershipProofDescription; }
        public void setOwnershipProofDescription(String ownershipProofDescription) { this.ownershipProofDescription = ownershipProofDescription; }
        public String getVerificationAnswer() { return verificationAnswer; }
        public void setVerificationAnswer(String verificationAnswer) { this.verificationAnswer = verificationAnswer; }
        public List<String> getPrivateEvidenceUrls() { return privateEvidenceUrls; }
        public void setPrivateEvidenceUrls(List<String> privateEvidenceUrls) { this.privateEvidenceUrls = privateEvidenceUrls; }
    }

    public static class ReviewClaimRequest {
        private boolean approved;

        @Size(max = 500)
        private String reviewNotes;

        public boolean isApproved() { return approved; }
        public void setApproved(boolean approved) { this.approved = approved; }
        public String getReviewNotes() { return reviewNotes; }
        public void setReviewNotes(String reviewNotes) { this.reviewNotes = reviewNotes; }
    }

    public static class AddEvidenceRequest {
        private List<String> evidenceUrls;
        @Size(max = 500)
        private String additionalNote;

        public List<String> getEvidenceUrls() { return evidenceUrls; }
        public void setEvidenceUrls(List<String> evidenceUrls) { this.evidenceUrls = evidenceUrls; }
        public String getAdditionalNote() { return additionalNote; }
        public void setAdditionalNote(String additionalNote) { this.additionalNote = additionalNote; }
    }

    public static class ClaimDto {
        private String id;
        private String itemId;
        private String itemTitle;
        private String itemOwnerId;
        private String claimantId;
        private String claimantName;
        private String matchId;
        private ClaimStatus status;
        private String ownershipProofDescription;
        private String verificationAnswer;
        private List<String> privateEvidenceUrls;
        private String reviewNotes;
        private Instant reviewedAt;
        private boolean claimantHandoverConfirmed;
        private Instant claimantHandoverAt;
        private boolean ownerHandoverConfirmed;
        private Instant ownerHandoverAt;
        private Instant createdAt;
        private Instant updatedAt;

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
        public void setPrivateEvidenceUrls(List<String> privateEvidenceUrls) { this.privateEvidenceUrls = privateEvidenceUrls; }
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
}
