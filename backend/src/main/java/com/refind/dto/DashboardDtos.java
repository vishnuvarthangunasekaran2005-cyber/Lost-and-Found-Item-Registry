package com.refind.dto;

import com.refind.model.AuditAction;

import java.time.Instant;
import java.util.List;

public class DashboardDtos {

    public static class PublicStatsDto {
        private long totalReports;
        private long activeLostReports;
        private long activeFoundReports;
        private long recoveredItems;
        private long totalUsers;
        private long recoveryRatePercent;

        public long getTotalReports() { return totalReports; }
        public void setTotalReports(long totalReports) { this.totalReports = totalReports; }
        public long getActiveLostReports() { return activeLostReports; }
        public void setActiveLostReports(long activeLostReports) { this.activeLostReports = activeLostReports; }
        public long getActiveFoundReports() { return activeFoundReports; }
        public void setActiveFoundReports(long activeFoundReports) { this.activeFoundReports = activeFoundReports; }
        public long getRecoveredItems() { return recoveredItems; }
        public void setRecoveredItems(long recoveredItems) { this.recoveredItems = recoveredItems; }
        public long getTotalUsers() { return totalUsers; }
        public void setTotalUsers(long totalUsers) { this.totalUsers = totalUsers; }
        public long getRecoveryRatePercent() { return recoveryRatePercent; }
        public void setRecoveryRatePercent(long recoveryRatePercent) { this.recoveryRatePercent = recoveryRatePercent; }
    }

    public static class UserDashboardDto {
        private long lostReportsCount;
        private long foundReportsCount;
        private long potentialMatchesCount;
        private long pendingClaimsCount;
        private long recoveredItemsCount;
        private long unreadNotificationsCount;
        private List<AuditLogDto> recentActivity;
        private List<NotificationDtos.NotificationDto> recentNotifications;

        public long getLostReportsCount() { return lostReportsCount; }
        public void setLostReportsCount(long lostReportsCount) { this.lostReportsCount = lostReportsCount; }
        public long getFoundReportsCount() { return foundReportsCount; }
        public void setFoundReportsCount(long foundReportsCount) { this.foundReportsCount = foundReportsCount; }
        public long getPotentialMatchesCount() { return potentialMatchesCount; }
        public void setPotentialMatchesCount(long potentialMatchesCount) { this.potentialMatchesCount = potentialMatchesCount; }
        public long getPendingClaimsCount() { return pendingClaimsCount; }
        public void setPendingClaimsCount(long pendingClaimsCount) { this.pendingClaimsCount = pendingClaimsCount; }
        public long getRecoveredItemsCount() { return recoveredItemsCount; }
        public void setRecoveredItemsCount(long recoveredItemsCount) { this.recoveredItemsCount = recoveredItemsCount; }
        public long getUnreadNotificationsCount() { return unreadNotificationsCount; }
        public void setUnreadNotificationsCount(long unreadNotificationsCount) { this.unreadNotificationsCount = unreadNotificationsCount; }
        public List<AuditLogDto> getRecentActivity() { return recentActivity; }
        public void setRecentActivity(List<AuditLogDto> recentActivity) { this.recentActivity = recentActivity; }
        public List<NotificationDtos.NotificationDto> getRecentNotifications() { return recentNotifications; }
        public void setRecentNotifications(List<NotificationDtos.NotificationDto> recentNotifications) { this.recentNotifications = recentNotifications; }
    }

    public static class AuditLogDto {
        private String id;
        private String actorId;
        private String actorEmail;
        private AuditAction action;
        private String targetType;
        private String targetId;
        private String details;
        private Instant createdAt;

        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
        public String getActorId() { return actorId; }
        public void setActorId(String actorId) { this.actorId = actorId; }
        public String getActorEmail() { return actorEmail; }
        public void setActorEmail(String actorEmail) { this.actorEmail = actorEmail; }
        public AuditAction getAction() { return action; }
        public void setAction(AuditAction action) { this.action = action; }
        public String getTargetType() { return targetType; }
        public void setTargetType(String targetType) { this.targetType = targetType; }
        public String getTargetId() { return targetId; }
        public void setTargetId(String targetId) { this.targetId = targetId; }
        public String getDetails() { return details; }
        public void setDetails(String details) { this.details = details; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }
}
