package com.authrbac.service;

import com.authrbac.dto.UserResponse;
import com.authrbac.entity.User;

import java.util.List;

public interface UserService {

    UserResponse getUserProfile(String email);

    List<UserResponse> getAllUsers();

    void deleteUser(Long userId);

    User getUserById(Long id);
}