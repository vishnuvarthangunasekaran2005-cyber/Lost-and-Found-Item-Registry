package com.refind.service;

import com.refind.dto.AuthDtos;
import com.refind.exception.ConflictException;
import com.refind.exception.ForbiddenException;
import com.refind.exception.ResourceNotFoundException;
import com.refind.mapper.DtoMapper;
import com.refind.model.AuditAction;
import com.refind.model.Role;
import com.refind.model.User;
import com.refind.repository.UserRepository;
import com.refind.security.JwtService;
import com.refind.security.UserPrincipal;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final DtoMapper dtoMapper;
    private final AuditLogService auditLogService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            AuthenticationManager authenticationManager,
            DtoMapper dtoMapper,
            AuditLogService auditLogService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
        this.dtoMapper = dtoMapper;
        this.auditLogService = auditLogService;
    }

    public AuthDtos.AuthResponse register(AuthDtos.RegisterRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ConflictException("An account with this email already exists");
        }

        User user = new User();
        user.setFullName(request.getFullName().trim());
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone() != null ? request.getPhone().trim() : null);
        user.setCity(request.getCity() != null ? request.getCity().trim() : null);
        user.setRole(Role.USER);
        user.setSuspended(false);

        User saved = userRepository.save(user);
        auditLogService.record(saved.getId(), saved.getEmail(), AuditAction.USER_REGISTERED,
                "USER", saved.getId(), "User registered");

        String token = jwtService.generateToken(new UserPrincipal(saved));
        return new AuthDtos.AuthResponse(token, dtoMapper.toUserDto(saved));
    }

    public AuthDtos.AuthResponse login(AuthDtos.LoginRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new org.springframework.security.authentication.BadCredentialsException("Invalid credentials"));

        if (user.isSuspended()) {
            throw new ForbiddenException("Your account has been suspended. Reason: " +
                    (user.getSuspensionReason() != null ? user.getSuspensionReason() : "Policy violation"));
        }

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedEmail, request.getPassword())
        );

        String token = jwtService.generateToken(new UserPrincipal(user));
        return new AuthDtos.AuthResponse(token, dtoMapper.toUserDto(user));
    }

    public AuthDtos.UserDto getCurrentUser(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return dtoMapper.toUserDto(user);
    }
}
