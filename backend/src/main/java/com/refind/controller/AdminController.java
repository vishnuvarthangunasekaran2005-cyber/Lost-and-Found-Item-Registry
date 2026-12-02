package com.refind.controller;

import com.refind.dto.*;
import com.refind.security.UserPrincipal;
import com.refind.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/overview")
    public ResponseEntity<ApiResponse<AdminDtos.AdminOverviewDto>> getOverview() {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getOverview()));
    }

    @GetMapping("/users")
    public ResponseEntity<ApiResponse<PagedResponse<AuthDtos.UserDto>>> listUsers(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(adminService.listUsers(search, page, size)));
    }

    @PatchMapping("/users/{userId}/suspension")
    public ResponseEntity<ApiResponse<AuthDtos.UserDto>> setSuspension(
            @PathVariable String userId,
            @Valid @RequestBody AdminDtos.SuspendUserRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok("User status updated",
                adminService.setUserSuspension(userId, request, principal)));
    }

    @GetMapping("/items")
    public ResponseEntity<ApiResponse<PagedResponse<ItemDtos.ItemDto>>> listItems(
            @RequestParam(defaultValue = "false") boolean flaggedOnly,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(adminService.listModerationItems(flaggedOnly, page, size)));
    }

    @PatchMapping("/items/{itemId}/flag")
    public ResponseEntity<ApiResponse<ItemDtos.ItemDto>> flagItem(
            @PathVariable String itemId,
            @Valid @RequestBody AdminDtos.FlagItemRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok("Item moderation status updated",
                adminService.flagItem(itemId, request, principal)));
    }

    @GetMapping("/audit-logs")
    public ResponseEntity<ApiResponse<PagedResponse<DashboardDtos.AuditLogDto>>> listAuditLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "25") int size) {
        return ResponseEntity.ok(ApiResponse.ok(adminService.listAuditLogs(page, size)));
    }
}
