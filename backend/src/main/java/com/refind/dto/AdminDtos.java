package com.refind.dto;

import jakarta.validation.constraints.Size;

public class AdminDtos {

    public static class AdminOverviewDto {
        private long totalUsers;
        private long suspendedUsers;
        private long totalLostReports;
        private long totalFoundReports;
        private long pendingClaims;
        private long recoveredItems;
        private long flaggedReports;

        public long getTotalUsers() { return totalUsers; }
        public void setTotalUsers(long totalUsers) { this.totalUsers = totalUsers; }
        public long getSuspendedUsers() { return suspendedUsers; }
        public void setSuspendedUsers(long suspendedUsers) { this.suspendedUsers = suspendedUsers; }
        public long getTotalLostReports() { return totalLostReports; }
        public void setTotalLostReports(long totalLostReports) { this.totalLostReports = totalLostReports; }
        public long getTotalFoundReports() { return totalFoundReports; }
        public void setTotalFoundReports(long totalFoundReports) { this.totalFoundReports = totalFoundReports; }
        public long getPendingClaims() { return pendingClaims; }
        public void setPendingClaims(long pendingClaims) { this.pendingClaims = pendingClaims; }
        public long getRecoveredItems() { return recoveredItems; }
        public void setRecoveredItems(long recoveredItems) { this.recoveredItems = recoveredItems; }
        public long getFlaggedReports() { return flaggedReports; }
        public void setFlaggedReports(long flaggedReports) { this.flaggedReports = flaggedReports; }
    }

    public static class SuspendUserRequest {
        private boolean suspended;
        @Size(max = 300)
        private String reason;

        public boolean isSuspended() { return suspended; }
        public void setSuspended(boolean suspended) { this.suspended = suspended; }
        public String getReason() { return reason; }
        public void setReason(String reason) { this.reason = reason; }
    }

    public static class FlagItemRequest {
        private boolean flagged;
        @Size(max = 300)
        private String reason;

        public boolean isFlagged() { return flagged; }
        public void setFlagged(boolean flagged) { this.flagged = flagged; }
        public String getReason() { return reason; }
        public void setReason(String reason) { this.reason = reason; }
    }
}
