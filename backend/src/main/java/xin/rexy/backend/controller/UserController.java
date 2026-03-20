package xin.rexy.backend.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import xin.rexy.backend.common.Result;
import xin.rexy.backend.entity.User;
import xin.rexy.backend.service.UserService;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserService userService;

    @GetMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public Result<List<User>> getAllUsers() {
        List<User> users = userService.getAllUsers();
        return Result.success(users);
    }

    @PostMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public Result<User> createUser(@RequestBody User user) {
        User createdUser = userService.createUser(user);
        return Result.success("用户添加成功", createdUser);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public Result<User> updateUser(@PathVariable Long id, @RequestBody User user) {
        try {
            User updatedUser = userService.updateUser(id, user);
            return Result.success("用户信息已更新", updatedUser);
        } catch (Exception e) {
            return Result.error(404, e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public Result<Void> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return Result.success("用户已删除", null);
    }

    @PostMapping("/{id}/reset-password")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public Result<Void> resetPassword(@PathVariable Long id, @RequestBody Map<String, String> body) {
        try {
            String newPassword = body.get("newPassword");
            userService.resetPassword(id, newPassword);
            return Result.success("密码已重置", null);
        } catch (Exception e) {
            return Result.error(404, e.getMessage());
        }
    }

    @PostMapping("/{id}/promote")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public Result<User> promoteToTechnician(@PathVariable Long id) {
        try {
            User user = userService.promoteToTechnician(id);
            return Result.success("已提升为技术人员", user);
        } catch (Exception e) {
            return Result.error(404, e.getMessage());
        }
    }
}
