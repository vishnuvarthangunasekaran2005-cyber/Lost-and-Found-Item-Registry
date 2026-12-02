package com.refind.model;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "matches")
@CompoundIndex(name = "lost_found_unique_idx", def = "{'lostItemId': 1, 'foundItemId': 1}", unique = true)
public class MatchRecord {

    @Id
    private String id;

    @Indexed
    private String lostItemId;

    @Indexed
    private String foundItemId;

    @Indexed
    private String lostReporterId;

    @Indexed
    private String foundReporterId;

    private double scorePercentage;

    private List<String> reasons = new ArrayList<>();

    private boolean dismissed = false;

    @CreatedDate
    private Instant createdAt;

    public MatchRecord() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getLostItemId() { return lostItemId; }
    public void setLostItemId(String lostItemId) { this.lostItemId = lostItemId; }

    public String getFoundItemId() { return foundItemId; }
    public void setFoundItemId(String foundItemId) { this.foundItemId = foundItemId; }

    public String getLostReporterId() { return lostReporterId; }
    public void setLostReporterId(String lostReporterId) { this.lostReporterId = lostReporterId; }

    public String getFoundReporterId() { return foundReporterId; }
    public void setFoundReporterId(String foundReporterId) { this.foundReporterId = foundReporterId; }

    public double getScorePercentage() { return scorePercentage; }
    public void setScorePercentage(double scorePercentage) { this.scorePercentage = scorePercentage; }

    public List<String> getReasons() { return reasons; }
    public void setReasons(List<String> reasons) { this.reasons = reasons != null ? reasons : new ArrayList<>(); }

    public boolean isDismissed() { return dismissed; }
    public void setDismissed(boolean dismissed) { this.dismissed = dismissed; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
