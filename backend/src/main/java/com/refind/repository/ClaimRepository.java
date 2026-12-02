package com.refind.repository;

import com.refind.model.Claim;
import com.refind.model.ClaimStatus;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface ClaimRepository extends MongoRepository<Claim, String> {
    List<Claim> findByItemIdOrderByCreatedAtDesc(String itemId);
    List<Claim> findByClaimantIdOrderByCreatedAtDesc(String claimantId);
    List<Claim> findByItemOwnerIdOrderByCreatedAtDesc(String itemOwnerId);
    Optional<Claim> findByItemIdAndClaimantIdAndStatusIn(String itemId, String claimantId, List<ClaimStatus> statuses);
    long countByStatus(ClaimStatus status);
    long countByClaimantIdAndStatus(String claimantId, ClaimStatus status);
    long countByItemOwnerIdAndStatus(String itemOwnerId, ClaimStatus status);
}
