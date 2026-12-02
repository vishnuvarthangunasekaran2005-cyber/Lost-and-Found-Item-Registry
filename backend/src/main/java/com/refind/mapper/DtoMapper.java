package com.refind.mapper;

import com.refind.dto.*;
import com.refind.model.*;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.List;

@Component
public class DtoMapper {

    public AuthDtos.UserDto toUserDto(User user) {
        AuthDtos.UserDto dto = new AuthDtos.UserDto();
        dto.setId(user.getId());
        dto.setFullName(user.getFullName());
        dto.setEmail(user.getEmail());
        dto.setPhone(user.getPhone());
        dto.setCity(user.getCity());
        dto.setRole(user.getRole());
        dto.setSuspended(user.isSuspended());
        dto.setSuspensionReason(user.getSuspensionReason());
        dto.setCreatedAt(user.getCreatedAt());
        return dto;
    }

    public ItemDtos.ItemDto toItemDto(Item item, String viewerUserId, boolean isAdmin) {
        ItemDtos.ItemDto dto = new ItemDtos.ItemDto();
        dto.setId(item.getId());
        dto.setReporterId(item.getReporterId());
        dto.setReporterName(item.getReporterName());
        dto.setType(item.getType());
        dto.setStatus(item.getStatus());
        dto.setTitle(item.getTitle());
        dto.setCategory(item.getCategory());
        dto.setDescription(item.getDescription());
        // Sensitive identifying details are private to the reporter and ADMIN
        boolean canSeePrivate = isAdmin || (viewerUserId != null && viewerUserId.equals(item.getReporterId()));
        dto.setPrivateIdentifyingDetails(canSeePrivate ? item.getPrivateIdentifyingDetails() : null);
        dto.setVerificationQuestion(item.getVerificationQuestion());
        dto.setLocation(item.getLocation());
        dto.setCity(item.getCity());
        dto.setIncidentDate(item.getIncidentDate());
        dto.setApproximateTime(item.getApproximateTime());
        dto.setImageUrls(item.getImageUrls() != null ? item.getImageUrls() : Collections.emptyList());
        dto.setFlagged(item.isFlagged());
        dto.setFlagReason(isAdmin ? item.getFlagReason() : null);
        dto.setOwnerHandoverConfirmed(item.isOwnerHandoverConfirmed());
        dto.setOwnerHandoverAt(item.getOwnerHandoverAt());
        dto.setFinderHandoverConfirmed(item.isFinderHandoverConfirmed());
        dto.setFinderHandoverAt(item.getFinderHandoverAt());
        dto.setRecoveredAt(item.getRecoveredAt());
        dto.setCreatedAt(item.getCreatedAt());
        dto.setUpdatedAt(item.getUpdatedAt());
        return dto;
    }

    public ClaimDtos.ClaimDto toClaimDto(Claim claim, String viewerUserId, boolean isAdmin) {
        ClaimDtos.ClaimDto dto = new ClaimDtos.ClaimDto();
        dto.setId(claim.getId());
        dto.setItemId(claim.getItemId());
        dto.setItemTitle(claim.getItemTitle());
        dto.setItemOwnerId(claim.getItemOwnerId());
        dto.setClaimantId(claim.getClaimantId());
        dto.setClaimantName(claim.getClaimantName());
        dto.setMatchId(claim.getMatchId());
        dto.setStatus(claim.getStatus());
        dto.setOwnershipProofDescription(claim.getOwnershipProofDescription());
        dto.setVerificationAnswer(claim.getVerificationAnswer());
        boolean authorized = isAdmin || (viewerUserId != null &&
                (viewerUserId.equals(claim.getClaimantId()) || viewerUserId.equals(claim.getItemOwnerId())));
        dto.setPrivateEvidenceUrls(authorized ? claim.getPrivateEvidenceUrls() : List.of());
        dto.setReviewNotes(claim.getReviewNotes());
        dto.setReviewedAt(claim.getReviewedAt());
        dto.setClaimantHandoverConfirmed(claim.isClaimantHandoverConfirmed());
        dto.setClaimantHandoverAt(claim.getClaimantHandoverAt());
        dto.setOwnerHandoverConfirmed(claim.isOwnerHandoverConfirmed());
        dto.setOwnerHandoverAt(claim.getOwnerHandoverAt());
        dto.setCreatedAt(claim.getCreatedAt());
        dto.setUpdatedAt(claim.getUpdatedAt());
        return dto;
    }

    public MessageDtos.ConversationDto toConversationDto(Conversation conv, String viewerUserId) {
        MessageDtos.ConversationDto dto = new MessageDtos.ConversationDto();
        dto.setId(conv.getId());
        dto.setParticipantIds(conv.getParticipantIds());
        dto.setParticipantNames(conv.getParticipantNames());
        dto.setItemId(conv.getItemId());
        dto.setItemTitle(conv.getItemTitle());
        dto.setLastMessagePreview(conv.getLastMessagePreview());
        dto.setLastMessageAt(conv.getLastMessageAt());
        dto.setUnreadCount(conv.getUnreadCounts().getOrDefault(viewerUserId, 0));
        return dto;
    }

    public MessageDtos.MessageDto toMessageDto(Message msg) {
        MessageDtos.MessageDto dto = new MessageDtos.MessageDto();
        dto.setId(msg.getId());
        dto.setConversationId(msg.getConversationId());
        dto.setSenderId(msg.getSenderId());
        dto.setSenderName(msg.getSenderName());
        dto.setContent(msg.getContent());
        dto.setAttachmentUrl(msg.getAttachmentUrl());
        dto.setReadByUserIds(msg.getReadByUserIds());
        dto.setCreatedAt(msg.getCreatedAt());
        return dto;
    }

    public NotificationDtos.NotificationDto toNotificationDto(Notification notification) {
        NotificationDtos.NotificationDto dto = new NotificationDtos.NotificationDto();
        dto.setId(notification.getId());
        dto.setType(notification.getType());
        dto.setTitle(notification.getTitle());
        dto.setMessage(notification.getMessage());
        dto.setReferenceId(notification.getReferenceId());
        dto.setReferenceType(notification.getReferenceType());
        dto.setRead(notification.isRead());
        dto.setCreatedAt(notification.getCreatedAt());
        return dto;
    }

    public DashboardDtos.AuditLogDto toAuditLogDto(AuditLog log) {
        DashboardDtos.AuditLogDto dto = new DashboardDtos.AuditLogDto();
        dto.setId(log.getId());
        dto.setActorId(log.getActorId());
        dto.setActorEmail(log.getActorEmail());
        dto.setAction(log.getAction());
        dto.setTargetType(log.getTargetType());
        dto.setTargetId(log.getTargetId());
        dto.setDetails(log.getDetails());
        dto.setCreatedAt(log.getCreatedAt());
        return dto;
    }
}
