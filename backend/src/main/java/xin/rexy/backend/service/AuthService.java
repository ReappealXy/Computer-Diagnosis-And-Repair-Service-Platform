package xin.rexy.backend.service;

import xin.rexy.backend.dto.LoginRequest;
import xin.rexy.backend.dto.RegisterRequest;
import xin.rexy.backend.entity.User;
import xin.rexy.backend.entity.Admin;

public interface AuthService {
    String login(LoginRequest request);
    String register(RegisterRequest request);
    String adminLogin(LoginRequest request);
    User getCurrentUser(Long userId);
    void logout();
}
