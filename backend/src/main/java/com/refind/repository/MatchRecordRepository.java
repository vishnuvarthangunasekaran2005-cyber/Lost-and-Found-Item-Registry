package com.refind.repository;

import com.refind.model.MatchRecord;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface MatchRecordRepository extends MongoRepository<MatchRecord, String> {
    Optional<MatchRecord> findByLostItemIdAndFoundItemId(String lostItemId, String foundItemId);
    List<MatchRecord> findByLostReporterIdOrFoundReporterIdOrderByScorePercentageDesc(String lostReporterId, String foundReporterId);
    List<MatchRecord> findByLostItemIdOrFoundItemIdOrderByScorePercentageDesc(String lostItemId, String foundItemId);
    long countByLostReporterIdAndDismissedFalse(String lostReporterId);
    long countByFoundReporterIdAndDismissedFalse(String foundReporterId);
}
