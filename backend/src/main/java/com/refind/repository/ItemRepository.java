package com.refind.repository;

import com.refind.model.Item;
import com.refind.model.ItemCategory;
import com.refind.model.ItemStatus;
import com.refind.model.ItemType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface ItemRepository extends MongoRepository<Item, String> {
    Page<Item> findByReporterId(String reporterId, Pageable pageable);
    List<Item> findByReporterId(String reporterId);
    List<Item> findByTypeAndStatusIn(ItemType type, List<ItemStatus> statuses);
    List<Item> findTop8ByStatusInOrderByCreatedAtDesc(List<ItemStatus> statuses);
    long countByType(ItemType type);
    long countByStatus(ItemStatus status);
    long countByReporterIdAndType(String reporterId, ItemType type);
    long countByReporterIdAndStatus(String reporterId, ItemStatus status);
    long countByFlaggedTrue();
    Page<Item> findByFlaggedTrue(Pageable pageable);
    List<Item> findByCategoryAndTypeAndStatusIn(ItemCategory category, ItemType type, List<ItemStatus> statuses);
}
