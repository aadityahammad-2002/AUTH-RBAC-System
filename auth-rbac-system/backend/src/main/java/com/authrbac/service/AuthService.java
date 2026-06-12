package com.authrbac.service;

import com.authrbac.dto.AuthResponse;
import com.authrbac.dto.LoginRequest;
import com.authrbac.dto.RegisterRequest;

public interface AuthService {

    AuthResponse register(RegisterRequest request);

    AuthResponse createAdmin(RegisterRequest request);

    boolean adminExists();

    AuthResponse login(LoginRequest request);
}