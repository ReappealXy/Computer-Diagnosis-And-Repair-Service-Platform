package xin.rexy.backend.dto;

import lombok.Data;

@Data
public class RegisterRequest {
    private String name;
    private String studentId;
    private String username;
    private String password;
    private String phone;
    private String wechat;
}
