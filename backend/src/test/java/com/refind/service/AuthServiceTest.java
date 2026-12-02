package com.refind.service;

import com.refind.dto.AuthDtos;
import com.refind.exception.ConflictException;
import com.refind.exception.ForbiddenException;
import com.refind.mapper.DtoMapper;
import com.refind.model.Role;
import com.refind.model.User;
import com.refind.repository.UserRepository;
import com.refind.security.JwtService;
import com.refind.security.UserPrincipal;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private JwtService jwtService;
    @Mock
    private AuthenticationManager authenticationManager;
    @Mock
    private AuditLogService auditLogService;

    private PasswordEncoder passwordEncoder;
    private AuthService authService;

    @BeforeEach
    void setUp() {
        passwordEncoder = new BCryptPasswordEncoder(4);
        authService = new AuthService(
                userRepository, passwordEncoder, jwtService,
                authenticationManager, new DtoMapper(), auditLogService
        );
    }

    @Test
    void register_succeedsAndHashesPassword() {
        AuthDtos.RegisterRequest req = new AuthDtos.RegisterRequest();
        req.setFullName("Alice Chen");
        req.setEmail("alice@example.com");
        req.setPassword("Password@123");
        req.setCity("San Francisco");

        when(userRepository.existsByEmailIgnoreCase("alice@example.com")).thenReturn(false);
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId("user-1");
            return u;
        });
        when(jwtService.generateToken(any(UserPrincipal.class))).thenReturn("jwt-token");

        AuthDtos.AuthResponse res = authService.register(req);

        assertEquals("jwt-token", res.getToken());
        assertEquals("alice@example.com", res.getUser().getEmail());
        assertEquals(Role.USER, res.getUser().getRole());
        verify(auditLogService).record(eq("user-1"), eq("alice@example.com"), any(), eq("USER"), eq("user-1"), any());
    }

    @Test
    void register_duplicateEmailThrowsConflict() {
        AuthDtos.RegisterRequest req = new AuthDtos.RegisterRequest();
        req.setFullName("Alice");
        req.setEmail("alice@example.com");
        req.setPassword("Password@123");

        when(userRepository.existsByEmailIgnoreCase("alice@example.com")).thenReturn(true);

        assertThrows(ConflictException.class, () -> authService.register(req));
        verify(userRepository, never()).save(any());
    }

    @Test
    void login_suspendedUserThrowsForbidden() {
        User user = new User();
        user.setId("u1");
        user.setEmail("bob@example.com");
        user.setSuspended(true);
        user.setSuspensionReason("Spam");

        when(userRepository.findByEmailIgnoreCase("bob@example.com")).thenReturn(Optional.of(user));

        AuthDtos.LoginRequest req = new AuthDtos.LoginRequest();
        req.setEmail("bob@example.com");
        req.setPassword("Password@123");

        assertThrows(ForbiddenException.class, () -> authService.login(req));
    }
}
