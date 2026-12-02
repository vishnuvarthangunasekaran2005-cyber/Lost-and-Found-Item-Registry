package com.refind.controller;

import com.refind.dto.ApiResponse;
import com.refind.dto.MatchDtos;
import com.refind.security.UserPrincipal;
import com.refind.service.MatchingService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/matches")
public class MatchController {

    private final MatchingService matchingService;

    public MatchController(MatchingService matchingService) {
        this.matchingService = matchingService;
    }

    @GetMapping("/my")
    public ResponseEntity<ApiResponse<List<MatchDtos.MatchDto>>> getMyMatches(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(matchingService.getMatchesForUser(principal.getId(), principal.isAdmin())));
    }

    @GetMapping("/item/{itemId}")
    public ResponseEntity<ApiResponse<List<MatchDtos.MatchDto>>> getItemMatches(
            @PathVariable String itemId,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(
                matchingService.getMatchesForItem(itemId, principal.getId(), principal.isAdmin())));
    }

    @PatchMapping("/{matchId}/dismiss")
    public ResponseEntity<ApiResponse<Void>> dismissMatch(
            @PathVariable String matchId,
            @AuthenticationPrincipal UserPrincipal principal) {
        matchingService.dismissMatch(matchId, principal.getId());
        return ResponseEntity.ok(ApiResponse.ok("Match dismissed", null));
    }
}
