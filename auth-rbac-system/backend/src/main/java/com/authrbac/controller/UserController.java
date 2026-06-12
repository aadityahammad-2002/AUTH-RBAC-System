package com.authrbac.controller;

import com.authrbac.dto.UserResponse;
import com.authrbac.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
@Tag(name = "User")
@SecurityRequirement(name = "bearerAuth")
public class UserController {

    private final UserService userService;

    @GetMapping("/profile")
    @Operation(summary = "Get user profile")
    public ResponseEntity<UserResponse> getProfile(Authentication authentication) {
        String email = authentication.getName();
        log.debug("Fetching profile for: {}", email);

        return ResponseEntity.ok(userService.getUserProfile(email));
    }

    @GetMapping("/dashboard")
    @Operation(summary = "Get dashboard data")
    public ResponseEntity<UserResponse> getDashboard(Authentication authentication) {
        String email = authentication.getName();
        log.debug("Fetching dashboard for: {}", email);

        // currently returning profile, can be extended with more data later
        return ResponseEntity.ok(userService.getUserProfile(email));
    }
}