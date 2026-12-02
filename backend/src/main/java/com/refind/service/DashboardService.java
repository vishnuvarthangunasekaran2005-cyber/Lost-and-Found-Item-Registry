package com.refind.service;

import com.refind.dto.DashboardDtos;
import com.refind.mapper.DtoMapper;
import com.refind.model.ClaimStatus;
import com.refind.model.ItemStatus;
import com.refind.model.ItemType;
import com.refind.repository.*;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DashboardService {

    private final ItemRepository itemRepository;
    private final UserRepository userRepository;
    private final MatchRecordRepository matchRecordRepository;
    private final ClaimRepository claimRepository;
    private final NotificationRepository notificationRepository;
    private final AuditLogRepository auditLogRepository;
    private final DtoMapper dtoMapper;

    public DashboardService(
            ItemRepository itemRepository,
            UserRepository userRepository,
            MatchRecordRepository matchRecordRepository,
            ClaimRepository claimRepository,
            NotificationRepository notificationRepository,
            AuditLogRepository auditLogRepository,
            DtoMapper dtoMapper) {
        this.itemRepository = itemRepository;
        this.userRepository = userRepository;
        this.matchRecordRepository = matchRecordRepository;
        this.claimRepository = claimRepository;
        this.notificationRepository = notificationRepository;
        this.auditLogRepository = auditLogRepository;
        this.dtoMapper = dtoMapper;
    }

    public DashboardDtos.PublicStatsDto getPublicStats() {
        long totalReports = itemRepository.count();
        long lostReports = itemRepository.countByType(ItemType.LOST);
        long foundReports = itemRepository.countByType(ItemType.FOUND);
        long recoveredItems = itemRepository.countByStatus(ItemStatus.RECOVERED);
        long totalUsers = userRepository.count();

        long recoveryRate = totalReports > 0 ? Math.round((recoveredItems * 100.0) / totalReports) : 0;

        DashboardDtos.PublicStatsDto dto = new DashboardDtos.PublicStatsDto();
        dto.setTotalReports(totalReports);
        dto.setActiveLostReports(lostReports);
        dto.setActiveFoundReports(foundReports);
        dto.setRecoveredItems(recoveredItems);
        dto.setTotalUsers(totalUsers);
        dto.setRecoveryRatePercent(recoveryRate);
        return dto;
    }

    public DashboardDtos.UserDashboardDto getUserDashboard(String userId) {
        long lostCount = itemRepository.countByReporterIdAndType(userId, ItemType.LOST);
        long foundCount = itemRepository.countByReporterIdAndType(userId, ItemType.FOUND);
        long matchesCount = matchRecordRepository.countByLostReporterIdAndDismissedFalse(userId)
                + matchRecordRepository.countByFoundReporterIdAndDismissedFalse(userId);
        long pendingClaims = claimRepository.countByClaimantIdAndStatus(userId, ClaimStatus.PENDING)
                + claimRepository.countByItemOwnerIdAndStatus(userId, ClaimStatus.PENDING);
        long recoveredCount = itemRepository.countByReporterIdAndStatus(userId, ItemStatus.RECOVERED);
        long unreadNotifications = notificationRepository.countByUserIdAndReadFalse(userId);

        List<DashboardDtos.AuditLogDto> activity = auditLogRepository
                .findTop15ByActorIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(dtoMapper::toAuditLogDto)
                .toList();

        var recentNotifications = notificationRepository
                .findTop10ByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(dtoMapper::toNotificationDto)
                .toList();

        DashboardDtos.UserDashboardDto dto = new DashboardDtos.UserDashboardDto();
        dto.setLostReportsCount(lostCount);
        dto.setFoundReportsCount(foundCount);
        dto.setPotentialMatchesCount(matchesCount);
        dto.setPendingClaimsCount(pendingClaims);
        dto.setRecoveredItemsCount(recoveredCount);
        dto.setUnreadNotificationsCount(unreadNotifications);
        dto.setRecentActivity(activity);
        dto.setRecentNotifications(recentNotifications);
        return dto;
    }
}
