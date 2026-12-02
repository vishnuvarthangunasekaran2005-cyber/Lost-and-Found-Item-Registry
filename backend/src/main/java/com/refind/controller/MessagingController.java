package com.refind.controller;

import com.refind.dto.ApiResponse;
import com.refind.dto.MessageDtos;
import com.refind.dto.PagedResponse;
import com.refind.security.UserPrincipal;
import com.refind.service.MessagingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/messages")
public class MessagingController {

    private final MessagingService messagingService;

    public MessagingController(MessagingService messagingService) {
        this.messagingService = messagingService;
    }

    @PostMapping("/conversations")
    public ResponseEntity<ApiResponse<MessageDtos.ConversationDto>> startConversation(
            @Valid @RequestBody MessageDtos.StartConversationRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(messagingService.startOrGetConversation(principal.getId(), request)));
    }

    @GetMapping("/conversations")
    public ResponseEntity<ApiResponse<List<MessageDtos.ConversationDto>>> getConversations(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(messagingService.getUserConversations(principal.getId())));
    }

    @GetMapping("/conversations/{conversationId}")
    public ResponseEntity<ApiResponse<PagedResponse<MessageDtos.MessageDto>>> getMessages(
            @PathVariable String conversationId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(
                messagingService.getMessages(conversationId, principal.getId(), page, size)));
    }

    @PostMapping("/conversations/{conversationId}")
    public ResponseEntity<ApiResponse<MessageDtos.MessageDto>> sendMessage(
            @PathVariable String conversationId,
            @Valid @RequestBody MessageDtos.SendMessageRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(messagingService.sendMessage(conversationId, principal.getId(), request)));
    }

    @PatchMapping("/conversations/{conversationId}/read")
    public ResponseEntity<ApiResponse<Void>> markRead(
            @PathVariable String conversationId,
            @AuthenticationPrincipal UserPrincipal principal) {
        messagingService.markConversationRead(conversationId, principal.getId());
        return ResponseEntity.ok(ApiResponse.ok("Marked as read", null));
    }
}
