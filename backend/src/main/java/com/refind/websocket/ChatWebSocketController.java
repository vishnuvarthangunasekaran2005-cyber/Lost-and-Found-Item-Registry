package com.refind.websocket;

import com.refind.dto.MessageDtos;
import com.refind.security.UserPrincipal;
import com.refind.service.MessagingService;
import jakarta.validation.Valid;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;

import java.security.Principal;

@Controller
public class ChatWebSocketController {

    private final MessagingService messagingService;

    public ChatWebSocketController(MessagingService messagingService) {
        this.messagingService = messagingService;
    }

    @MessageMapping("/conversations/{conversationId}/send")
    public void handleChatMessage(
            @DestinationVariable String conversationId,
            @Valid @Payload MessageDtos.SendMessageRequest request,
            Principal principal) {
        if (principal instanceof Authentication auth && auth.getPrincipal() instanceof UserPrincipal userPrincipal) {
            messagingService.sendMessage(conversationId, userPrincipal.getId(), request);
        }
    }
}
