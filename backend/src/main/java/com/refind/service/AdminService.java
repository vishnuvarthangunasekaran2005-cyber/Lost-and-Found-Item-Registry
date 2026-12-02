package com.refind.service;

import com.refind.dto.*;
import com.refind.exception.BadRequestException;
import com.refind.exception.ResourceNotFoundException;
import com.refind.mapper.DtoMapper;
import com.refind.model.*;
import com.refind.repository.*;
import com.refind.security.UserPrincipal;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final ItemRepository itemRepository;
    private final ClaimRepository claimRepository;
    private final AuditLogRepository auditLogRepository;
    private final DtoMapper dtoMapper;
    private final AuditLogService auditLogService;

    public AdminService(
            UserRepository userRepository,
            ItemRepository itemRepository,
            ClaimRepository claimRepository,
            AuditLogRepository auditLogRepository,
            DtoMapper dtoMapper,
            AuditLogService auditLogService) {
        this.userRepository = userRepository;
        this.itemRepository = itemRepository;
        this.claimRepository = claimRepository;
        this.auditLogRepository = auditLogRepository;
        this.dtoMapper = dtoMapper;
        this.auditLogService = auditLogService;
    }

    public AdminDtos.AdminOverviewDto getOverview() {
        AdminDtos.AdminOverviewDto dto = new AdminDtos.AdminOverviewDto();
        dto.setTotalUsers(userRepository.count());
        dto.setSuspendedUsers(userRepository.countBySuspendedTrue());
        dto.setTotalLostReports(itemRepository.countByType(ItemType.LOST));
        dto.setTotalFoundReports(itemRepository.countByType(ItemType.FOUND));
        dto.setPendingClaims(claimRepository.countByStatus(ClaimStatus.PENDING));
        dto.setRecoveredItems(itemRepository.countByStatus(ItemStatus.RECOVERED));
        dto.setFlaggedReports(itemRepository.countByFlaggedTrue());
        return dto;
    }

    public PagedResponse<AuthDtos.UserDto> listUsers(String search, int page, int size) {
        PageRequest pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<User> users = (search != null && !search.isBlank())
                ? userRepository.findByFullNameContainingIgnoreCaseOrEmailContainingIgnoreCase(search.trim(), search.trim(), pageable)
                : userRepository.findAll(pageable);
        return PagedResponse.from(users.map(dtoMapper::toUserDto));
    }

    public AuthDtos.UserDto setUserSuspension(String targetUserId, AdminDtos.SuspendUserRequest request, UserPrincipal admin) {
        if (targetUserId.equals(admin.getId())) {
            throw new BadRequestException("Admins cannot suspend their own account");
        }
        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setSuspended(request.isSuspended());
        user.setSuspensionReason(request.isSuspended() ? request.getReason() : null);
        User saved = userRepository.save(user);

        auditLogService.record(
                admin.getId(),
                admin.getEmail(),
                request.isSuspended() ? AuditAction.USER_SUSPENDED : AuditAction.USER_ACTIVATED,
                "USER",
                saved.getId(),
                (request.isSuspended() ? "Suspended user: " : "Reactivated user: ") + saved.getEmail()
        );
        return dtoMapper.toUserDto(saved);
    }

    public PagedResponse<ItemDtos.ItemDto> listModerationItems(boolean flaggedOnly, int page, int size) {
        PageRequest pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<Item> items = flaggedOnly
                ? itemRepository.findByFlaggedTrue(pageable)
                : itemRepository.findAll(pageable);
        return PagedResponse.from(items.map(i -> dtoMapper.toItemDto(i, null, true)));
    }

    public ItemDtos.ItemDto flagItem(String itemId, AdminDtos.FlagItemRequest request, UserPrincipal admin) {
        Item item = itemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found"));
        item.setFlagged(request.isFlagged());
        item.setFlagReason(request.isFlagged() ? request.getReason() : null);
        Item saved = itemRepository.save(item);

        auditLogService.record(
                admin.getId(),
                admin.getEmail(),
                AuditAction.ITEM_FLAGGED,
                "ITEM",
                saved.getId(),
                (request.isFlagged() ? "Flagged item: " : "Unflagged item: ") + saved.getTitle()
        );
        return dtoMapper.toItemDto(saved, admin.getId(), true);
    }

    public PagedResponse<DashboardDtos.AuditLogDto> listAuditLogs(int page, int size) {
        Page<DashboardDtos.AuditLogDto> logs = auditLogRepository
                .findAllByOrderByCreatedAtDesc(PageRequest.of(page, size))
                .map(dtoMapper::toAuditLogDto);
        return PagedResponse.from(logs);
    }
}
