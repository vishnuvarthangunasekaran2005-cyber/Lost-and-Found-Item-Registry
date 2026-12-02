package com.refind.controller;

import com.refind.dto.ApiResponse;
import com.refind.dto.DashboardDtos;
import com.refind.dto.ItemDtos;
import com.refind.service.DashboardService;
import com.refind.service.ItemService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/public")
public class PublicController {

    private final DashboardService dashboardService;
    private final ItemService itemService;

    public PublicController(DashboardService dashboardService, ItemService itemService) {
        this.dashboardService = dashboardService;
        this.itemService = itemService;
    }

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<DashboardDtos.PublicStatsDto>> getPublicStats() {
        return ResponseEntity.ok(ApiResponse.ok(dashboardService.getPublicStats()));
    }

    @GetMapping("/recent-items")
    public ResponseEntity<ApiResponse<List<ItemDtos.ItemDto>>> getRecentItems() {
        return ResponseEntity.ok(ApiResponse.ok(itemService.getRecentPublicItems()));
    }
}
