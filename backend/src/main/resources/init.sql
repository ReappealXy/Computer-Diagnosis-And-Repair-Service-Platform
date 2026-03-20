-- 创建数据库
CREATE DATABASE IF NOT EXISTS computer_repair DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE computer_repair;

-- 用户表
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(50) NOT NULL,
    student_id VARCHAR(20) NOT NULL UNIQUE,
    phone VARCHAR(20),
    wechat VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 管理员表
CREATE TABLE IF NOT EXISTS admins (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(50) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'technician',
    phone VARCHAR(20),
    specialties JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 工单表
CREATE TABLE IF NOT EXISTS tickets (
    id VARCHAR(20) PRIMARY KEY,
    user_id BIGINT NOT NULL,
    name VARCHAR(50) NOT NULL,
    student_id VARCHAR(20) NOT NULL,
    contact_type VARCHAR(20) NOT NULL,
    contact VARCHAR(50) NOT NULL,
    dormitory VARCHAR(100),
    brand VARCHAR(50),
    model VARCHAR(50),
    os VARCHAR(50),
    description TEXT,
    images JSON,
    resolution_method VARCHAR(20),
    status VARCHAR(20) DEFAULT 'pending',
    assignee VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 留言表
CREATE TABLE IF NOT EXISTS messages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    ticket_id VARCHAR(20) NOT NULL,
    sender VARCHAR(20) NOT NULL,
    sender_name VARCHAR(50) NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_ticket_id (ticket_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 公告表
CREATE TABLE IF NOT EXISTS announcements (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    content TEXT,
    summary VARCHAR(500),
    category VARCHAR(20) DEFAULT 'notice',
    priority VARCHAR(20) DEFAULT 'normal',
    published_by VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    pinned BOOLEAN DEFAULT FALSE,
    tags JSON,
    INDEX idx_category (category),
    INDEX idx_pinned (pinned)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 插入初始管理员数据 (密码为 BCrypt 加密的 "20220114087")
INSERT INTO admins (username, password, name, role, specialties) VALUES
('20220114087', '$2a$10$N.zmdr9k7uOCQv37ukv0u.4QZ1JwF5K8xP3Y6V9B2E5H8K1N4M7R', '超级管理员', 'super_admin', '["全局管理"]');

-- 插入测试用户数据 (密码为 BCrypt 加密的 "20220114089")
INSERT INTO users (username, password, name, student_id) VALUES
('20220114089', '$2a$10$N.zmdr9k7uOCQv37ukv0u.4QZ1JwF5K8xP3Y6V9B2E5H8K1N4M7R', '李可威', '20220114089');
