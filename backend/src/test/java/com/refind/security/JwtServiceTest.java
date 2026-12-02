package com.refind.security;

import com.refind.model.Role;
import com.refind.model.User;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {

    @Test
    void generateAndValidateToken() {
        JwtService jwtService = new JwtService(
                "TestSecretKeyForReFindJwtSigningMustBeAtLeast256BitsLong123456",
                3600000L
        );

        User user = new User();
        user.setId("u-123");
        user.setEmail("user@refind.app");
        user.setFullName("Test User");
        user.setRole(Role.USER);
        user.setPasswordHash("hashed");

        UserPrincipal principal = new UserPrincipal(user);
        String token = jwtService.generateToken(principal);

        assertNotNull(token);
        assertEquals("user@refind.app", jwtService.extractEmail(token));
        assertTrue(jwtService.isTokenValid(token, "user@refind.app"));
        assertFalse(jwtService.isTokenValid(token, "other@refind.app"));
    }
}
