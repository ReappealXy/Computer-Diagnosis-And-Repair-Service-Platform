package xin.rexy.backend.service;

import xin.rexy.backend.entity.Admin;
import java.util.List;

public interface AdminService {
    List<Admin> getAllAdmins();
    List<Admin> getTechnicians();
    Admin getAdminByName(String name);
    Admin createAdmin(Admin admin);
    Admin updateAdmin(Long id, Admin admin);
    void deleteAdmin(Long id);
    void resetPassword(Long id, String newPassword);
}
