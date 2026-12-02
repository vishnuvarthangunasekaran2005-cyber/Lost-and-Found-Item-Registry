package com.refind.controller;

import com.refind.dto.ApiResponse;
import com.refind.dto.ItemDtos;
import com.refind.dto.PagedResponse;
import com.refind.model.ItemCategory;
import com.refind.model.ItemStatus;
import com.refind.model.ItemType;
import com.refind.security.UserPrincipal;
import com.refind.service.ItemService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/items")
public class ItemController {

    private final ItemService itemService;

    public ItemController(ItemService itemService) {
        this.itemService = itemService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<PagedResponse<ItemDtos.ItemDto>>> searchItems(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) ItemType type,
            @RequestParam(required = false) ItemCategory category,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) ItemStatus status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateFrom,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateTo,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size,
            @AuthenticationPrincipal UserPrincipal principal) {

        String viewerId = principal != null ? principal.getId() : null;
        boolean isAdmin = principal != null && principal.isAdmin();
        PagedResponse<ItemDtos.ItemDto> result = itemService.searchItems(
                q, type, category, city, status, dateFrom, dateTo, sortBy, sortDir, page, size, viewerId, isAdmin);
        return ResponseEntity.ok(ApiResponse.ok(result));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ItemDtos.ItemDto>> getItem(
            @PathVariable String id,
            @AuthenticationPrincipal UserPrincipal principal) {
        String viewerId = principal != null ? principal.getId() : null;
        boolean isAdmin = principal != null && principal.isAdmin();
        return ResponseEntity.ok(ApiResponse.ok(itemService.getItemById(id, viewerId, isAdmin)));
    }

    @GetMapping("/my")
    public ResponseEntity<ApiResponse<PagedResponse<ItemDtos.ItemDto>>> getMyItems(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(itemService.getMyItems(principal.getId(), page, size)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ItemDtos.ItemDto>> createItem(
            @Valid @RequestBody ItemDtos.CreateItemRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        ItemDtos.ItemDto created = itemService.createItem(request, principal);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Item report created", created));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<ItemDtos.ItemDto>> updateItem(
            @PathVariable String id,
            @Valid @RequestBody ItemDtos.UpdateItemRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok("Item report updated", itemService.updateItem(id, request, principal)));
    }

    @PatchMapping("/{id}/close")
    public ResponseEntity<ApiResponse<ItemDtos.ItemDto>> closeItem(
            @PathVariable String id,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok("Item report closed", itemService.closeItem(id, principal)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteItem(
            @PathVariable String id,
            @AuthenticationPrincipal UserPrincipal principal) {
        itemService.deleteItem(id, principal);
        return ResponseEntity.ok(ApiResponse.ok("Item report deleted", null));
    }
}
