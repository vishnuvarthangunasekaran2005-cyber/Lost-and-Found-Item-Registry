package com.refind.controller;

import com.refind.dto.ApiResponse;
import com.refind.dto.ClaimDtos;
import com.refind.dto.DashboardDtos;
import com.refind.security.UserPrincipal;
import com.refind.service.ClaimService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/claims")
public class ClaimController {

    private final ClaimService claimService;

    public ClaimController(ClaimService claimService) {
        this.claimService = claimService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ClaimDtos.ClaimDto>> submitClaim(
            @Valid @RequestBody ClaimDtos.CreateClaimRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Ownership claim submitted", claimService.submitClaim(request, principal)));
    }

    @PostMapping("/{claimId}/evidence")
    public ResponseEntity<ApiResponse<ClaimDtos.ClaimDto>> addEvidence(
            @PathVariable String claimId,
            @Valid @RequestBody ClaimDtos.AddEvidenceRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok("Verification evidence added",
                claimService.addEvidence(claimId, request, principal)));
    }

    @PatchMapping("/{claimId}/review")
    public ResponseEntity<ApiResponse<ClaimDtos.ClaimDto>> reviewClaim(
            @PathVariable String claimId,
            @Valid @RequestBody ClaimDtos.ReviewClaimRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok("Claim reviewed", claimService.reviewClaim(claimId, request, principal)));
    }

    @PatchMapping("/{claimId}/confirm-handover")
    public ResponseEntity<ApiResponse<ClaimDtos.ClaimDto>> confirmHandover(
            @PathVariable String claimId,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok("Handover confirmed", claimService.confirmHandover(claimId, principal)));
    }

    @GetMapping("/submitted")
    public ResponseEntity<ApiResponse<List<ClaimDtos.ClaimDto>>> getSubmittedClaims(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(claimService.getMySubmittedClaims(principal)));
    }

    @GetMapping("/received")
    public ResponseEntity<ApiResponse<List<ClaimDtos.ClaimDto>>> getReceivedClaims(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(claimService.getClaimsForMyItems(principal)));
    }

    @GetMapping("/item/{itemId}")
    public ResponseEntity<ApiResponse<List<ClaimDtos.ClaimDto>>> getClaimsByItem(
            @PathVariable String itemId,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(claimService.getClaimsByItem(itemId, principal)));
    }

    @GetMapping("/{claimId}/audit")
    public ResponseEntity<ApiResponse<List<DashboardDtos.AuditLogDto>>> getClaimAudit(
            @PathVariable String claimId,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(claimService.getClaimAuditHistory(claimId, principal)));
    }
}
