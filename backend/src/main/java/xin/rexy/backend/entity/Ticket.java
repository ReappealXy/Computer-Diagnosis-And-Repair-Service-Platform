package xin.rexy.backend.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.baomidou.mybatisplus.annotation.TableField;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
@TableName("tickets")
public class Ticket {
    @TableId(type = IdType.ASSIGN_ID)
    private String id; // WD20260301001
    private Long userId;
    private String name;
    private String studentId;
    private String contactType; // phone, wechat
    private String contact;
    private String dormitory;
    private String brand;
    private String model;
    private String os;
    private String description;

    @TableField(typeHandler = com.baomidou.mybatisplus.extension.handlers.JacksonTypeHandler.class)
    private List<String> images;

    private String resolutionMethod; // online, offline
    private String status; // pending, in_progress, completed
    private String assignee;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
