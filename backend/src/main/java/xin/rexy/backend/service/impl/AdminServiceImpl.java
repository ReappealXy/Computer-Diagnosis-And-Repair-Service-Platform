package xin.rexy.backend.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import xin.rexy.backend.entity.Admin;
import xin.rexy.backend.mapper.AdminMapper;
import xin.rexy.backend.service.AdminService;

import java.util.List;

@Service
public class AdminServiceImpl implements AdminService {

    @Autowired
    private AdminMapper adminMapper;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public List<Admin> getAllAdmins() {
        return adminMapper.selectList(null);
    }

    @Override
    public List<Admin> getTechnicians() {
        LambdaQueryWrapper<Admin> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Admin::getRole, "technician");
        return adminMapper.selectList(wrapper);
    }

    @Override
    public Admin getAdminByName(String name) {
        LambdaQueryWrapper<Admin> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Admin::getName, name);
        return adminMapper.selectOne(wrapper);
    }

    @Override
    public Admin createAdmin(Admin admin) {
        admin.setPassword(passwordEncoder.encode(admin.getPassword()));
        admin.setRole("technician");
        adminMapper.insert(admin);
        return admin;
    }

    @Override
    public Admin updateAdmin(Long id, Admin admin) {
        Admin existingAdmin = adminMapper.selectById(id);
        if (existingAdmin == null) {
            throw new RuntimeException("管理员不存在");
        }

        if (admin.getName() != null) {
            existingAdmin.setName(admin.getName());
        }
        if (admin.getPhone() != null) {
            existingAdmin.setPhone(admin.getPhone());
        }
        if (admin.getSpecialties() != null) {
            existingAdmin.setSpecialties(admin.getSpecialties());
        }

        adminMapper.updateById(existingAdmin);
        return existingAdmin;
    }

    @Override
    public void deleteAdmin(Long id) {
        adminMapper.deleteById(id);
    }

    @Override
    public void resetPassword(Long id, String newPassword) {
        Admin admin = adminMapper.selectById(id);
        if (admin == null) {
            throw new RuntimeException("管理员不存在");
        }

        admin.setPassword(passwordEncoder.encode(newPassword));
        adminMapper.updateById(admin);
    }
}
