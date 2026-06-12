package com.authrbac.controller;

import com.authrbac.dto.AuthResponse;
import com.authrbac.dto.LoginRequest;
import com.authrbac.dto.RegisterRequest;
import com.authrbac.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication")
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    @Operation(summary = "Register user")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        log.debug("Register attempt for: {}", request.getEmail());
        return ResponseEntity.status(201).body(authService.register(request));
    }

    @PostMapping("/login")
    @Operation(summary = "User login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        log.debug("Login attempt for: {}", request.getEmail());
        return ResponseEntity.ok(authService.login(request));
    }

    // remove or secure this endpoint after initial setup
    @PostMapping("/create-admin")
    @Operation(summary = "Create admin user")
    public ResponseEntity<AuthResponse> createAdmin(@Valid @RequestBody RegisterRequest request) {
        log.warn("Admin creation triggered for: {}", request.getEmail());
        return ResponseEntity.status(201).body(authService.createAdmin(request));
    }

    @GetMapping("/admin-exists")
    @Operation(summary = "Check admin exists")
    public ResponseEntity<Boolean> adminExists() {
        return ResponseEntity.ok(authService.adminExists());
    }
}