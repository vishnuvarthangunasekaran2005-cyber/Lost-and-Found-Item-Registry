package com.refind.dto;

import java.time.Instant;
import java.util.List;

public class MatchDtos {

    public static class MatchDto {
        private String id;
        private double scorePercentage;
        private List<String> reasons;
        private boolean dismissed;
        private Instant createdAt;
        private ItemDtos.ItemDto lostItem;
        private ItemDtos.ItemDto foundItem;

        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
        public double getScorePercentage() { return scorePercentage; }
        public void setScorePercentage(double scorePercentage) { this.scorePercentage = scorePercentage; }
        public List<String> getReasons() { return reasons; }
        public void setReasons(List<String> reasons) { this.reasons = reasons; }
        public boolean isDismissed() { return dismissed; }
        public void setDismissed(boolean dismissed) { this.dismissed = dismissed; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
        public ItemDtos.ItemDto getLostItem() { return lostItem; }
        public void setLostItem(ItemDtos.ItemDto lostItem) { this.lostItem = lostItem; }
        public ItemDtos.ItemDto getFoundItem() { return foundItem; }
        public void setFoundItem(ItemDtos.ItemDto foundItem) { this.foundItem = foundItem; }
    }
}
