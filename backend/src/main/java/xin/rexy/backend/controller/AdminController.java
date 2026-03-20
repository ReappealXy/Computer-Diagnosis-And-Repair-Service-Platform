package xin.rexy.backend.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import xin.rexy.backend.common.Result;
import xin.rexy.backend.entity.Admin;
import xin.rexy.backend.service.AdminService;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admins")
public class AdminController {

    @Autowired
    private AdminService adminService;

    @GetMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public Result<List<Admin>> getAllAdmins() {
        List<Admin> admins = adminService.getAllAdmins();
        return Result.success(admins);
    }

    @GetMapping("/technicians")
    @PreAuthorize("hasAnyRole('ADMIN', 'TECHNICIAN', 'SUPER_ADMIN')")
    public Result<List<Admin>> getTechnicians() {
        List<Admin> technicians = adminService.getTechnicians();
        return Result.success(technicians);
    }

    @GetMapping("/by-name/{name}")
    public Result<Admin> getAdminByName(@PathVariable String name) {
        Admin admin = adminService.getAdminByName(name);
        if (admin == null) {
            return Result.error(404, "管理员不存在");
        }
        return Result.success(admin);
    }

    @PostMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public Result<Admin> createAdmin(@RequestBody Admin admin) {
        Admin createdAdmin = adminService.createAdmin(admin);
        return Result.success("技术人员添加成功", createdAdmin);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public Result<Admin> updateAdmin(@PathVariable Long id, @RequestBody Admin admin) {
        try {
            Admin updatedAdmin = adminService.updateAdmin(id, admin);
            return Result.success("信息已更新", updatedAdmin);
        } catch (Exception e) {
            return Result.error(404, e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public Result<Void> deleteAdmin(@PathVariable Long id) {
        adminService.deleteAdmin(id);
        return Result.success("管理员已删除", null);
    }

    @PostMapping("/{id}/reset-password")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public Result<Void> resetPassword(@PathVariable Long id, @RequestBody Map<String, String> body) {
        try {
            String newPassword = body.get("newPassword");
            adminService.resetPassword(id, newPassword);
            return Result.success("密码已重置", null);
        } catch (Exception e) {
            return Result.error(404, e.getMessage());
        }
    }
}
