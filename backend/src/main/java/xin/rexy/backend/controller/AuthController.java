package xin.rexy.backend.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import xin.rexy.backend.common.Result;
import xin.rexy.backend.dto.LoginRequest;
import xin.rexy.backend.dto.RegisterRequest;
import xin.rexy.backend.entity.Admin;
import xin.rexy.backend.entity.User;
import xin.rexy.backend.mapper.AdminMapper;
import xin.rexy.backend.security.JwtUtil;
import xin.rexy.backend.service.AuthService;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private AdminMapper adminMapper;

    @PostMapping("/login")
    public Result<Map<String, Object>> login(@RequestBody LoginRequest request) {
        try {
            String token = authService.login(request);
            Long userId = jwtUtil.getUserIdFromToken(token);
            User user = authService.getCurrentUser(userId);

            Map<String, Object> data = new HashMap<>();
            data.put("token", token);
            data.put("user", user);

            return Result.success("登录成功", data);
        } catch (Exception e) {
            return Result.error(401, e.getMessage());
        }
    }

    @PostMapping("/register")
    public Result<Map<String, Object>> register(@RequestBody RegisterRequest request) {
        try {
            String token = authService.register(request);
            Long userId = jwtUtil.getUserIdFromToken(token);
            User user = authService.getCurrentUser(userId);

            Map<String, Object> data = new HashMap<>();
            data.put("token", token);
            data.put("user", user);

            return Result.success("注册成功", data);
        } catch (Exception e) {
            return Result.error(400, e.getMessage());
        }
    }

    @PostMapping("/admin/login")
    public Result<Map<String, Object>> adminLogin(@RequestBody LoginRequest request) {
        try {
            String token = authService.adminLogin(request);
            Long adminId = jwtUtil.getUserIdFromToken(token);
            Admin admin = adminMapper.selectById(adminId);

            Map<String, Object> data = new HashMap<>();
            data.put("token", token);
            data.put("admin", admin);

            return Result.success("登录成功", data);
        } catch (Exception e) {
            return Result.error(401, e.getMessage());
        }
    }

    @GetMapping("/me")
    public Result<User> getCurrentUser(Authentication authentication) {
        Long userId = (Long) authentication.getPrincipal();
        User user = authService.getCurrentUser(userId);
        return Result.success(user);
    }

    @PostMapping("/logout")
    public Result<Void> logout() {
        authService.logout();
        return Result.success("已退出", null);
    }
}
