package xin.rexy.backend.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import xin.rexy.backend.dto.LoginRequest;
import xin.rexy.backend.dto.RegisterRequest;
import xin.rexy.backend.entity.Admin;
import xin.rexy.backend.entity.User;
import xin.rexy.backend.mapper.AdminMapper;
import xin.rexy.backend.mapper.UserMapper;
import xin.rexy.backend.security.JwtUtil;
import xin.rexy.backend.service.AuthService;

@Service
public class AuthServiceImpl implements AuthService {

    @Autowired
    private UserMapper userMapper;

    @Autowired
    private AdminMapper adminMapper;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    @Override
    public String login(LoginRequest request) {
        LambdaQueryWrapper<User> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(User::getUsername, request.getUsername())
                .or()
                .eq(User::getStudentId, request.getUsername());

        User user = userMapper.selectOne(wrapper);

        if (user == null || !passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("用户名或密码错误");
        }

        return jwtUtil.generateToken(user.getId(), user.getUsername(), "user");
    }

    @Override
    public String register(RegisterRequest request) {
        LambdaQueryWrapper<User> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(User::getStudentId, request.getStudentId());
        if (userMapper.selectCount(wrapper) > 0) {
            throw new RuntimeException("该学号已注册");
        }

        User user = new User();
        user.setName(request.getName());
        user.setStudentId(request.getStudentId());
        user.setUsername(request.getUsername());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone());
        user.setWechat(request.getWechat());

        userMapper.insert(user);

        return jwtUtil.generateToken(user.getId(), user.getUsername(), "user");
    }

    @Override
    public String adminLogin(LoginRequest request) {
        LambdaQueryWrapper<Admin> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Admin::getUsername, request.getUsername());

        Admin admin = adminMapper.selectOne(wrapper);

        if (admin == null || !passwordEncoder.matches(request.getPassword(), admin.getPassword())) {
            throw new RuntimeException("用户名或密码错误");
        }

        return jwtUtil.generateToken(admin.getId(), admin.getUsername(), admin.getRole());
    }

    @Override
    public User getCurrentUser(Long userId) {
        return userMapper.selectById(userId);
    }

    @Override
    public void logout() {
        // JWT无状态,无需处理
    }
}
