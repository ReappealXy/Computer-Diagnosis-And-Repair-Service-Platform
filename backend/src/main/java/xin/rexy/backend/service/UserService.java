package xin.rexy.backend.service;

import xin.rexy.backend.entity.User;
import java.util.List;

public interface UserService {
    List<User> getAllUsers();
    User createUser(User user);
    User updateUser(Long id, User user);
    void deleteUser(Long id);
    void resetPassword(Long id, String newPassword);
    User promoteToTechnician(Long id);
}
