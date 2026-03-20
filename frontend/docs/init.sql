-- ============================================================
-- 高校电脑义诊平台 MySQL 初始化脚本
-- 创建数据库、表结构、初始数据
-- ============================================================

-- 创建数据库（如需）
-- CREATE DATABASE IF NOT EXISTS pc_clinic DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- USE pc_clinic;

-- ============================================================
-- 1. 管理员表（超级管理员 + 技术人员）
-- ============================================================
DROP TABLE IF EXISTS `ticket_messages`;
DROP TABLE IF EXISTS `tickets`;
DROP TABLE IF EXISTS `announcements`;
DROP TABLE IF EXISTS `admins`;
DROP TABLE IF EXISTS `users`;

CREATE TABLE `admins` (
  `id`          BIGINT       NOT NULL AUTO_INCREMENT,
  `username`    VARCHAR(50)  NOT NULL COMMENT '登录账号（学号）',
  `password`    VARCHAR(100) NOT NULL COMMENT '登录密码（明文存储）',
  `name`        VARCHAR(50)  NOT NULL COMMENT '姓名',
  `role`        ENUM('super_admin', 'technician') NOT NULL DEFAULT 'technician' COMMENT '角色',
  `phone`       VARCHAR(20)  DEFAULT NULL COMMENT '联系电话',
  `specialties` VARCHAR(255) DEFAULT NULL COMMENT '擅长领域，逗号分隔',
  `created_at`  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_admin_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='管理员/技术人员表';

-- ============================================================
-- 2. 用户表（学生）
-- ============================================================
CREATE TABLE `users` (
  `id`          BIGINT       NOT NULL AUTO_INCREMENT,
  `username`    VARCHAR(50)  NOT NULL COMMENT '登录账号（学号）',
  `password`    VARCHAR(100) NOT NULL COMMENT '登录密码（明文存储）',
  `name`        VARCHAR(50)  NOT NULL COMMENT '姓名',
  `student_id`  VARCHAR(20)  NOT NULL COMMENT '学号',
  `phone`       VARCHAR(20)  DEFAULT NULL COMMENT '手机号',
  `wechat`      VARCHAR(50)  DEFAULT NULL COMMENT '微信号',
  `created_at`  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_username` (`username`),
  UNIQUE KEY `uk_user_student_id` (`student_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='学生用户表';

-- ============================================================
-- 3. 工单表
-- ============================================================
CREATE TABLE `tickets` (
  `id`                VARCHAR(20)  NOT NULL COMMENT '工单号，如 WD20260301001',
  `user_id`           BIGINT       DEFAULT NULL COMMENT '关联用户ID',
  `name`              VARCHAR(50)  NOT NULL COMMENT '提交人姓名',
  `student_id`        VARCHAR(20)  DEFAULT NULL COMMENT '学号',
  `contact_type`      ENUM('phone', 'wechat') DEFAULT 'phone' COMMENT '联系方式类型',
  `contact`           VARCHAR(50)  NOT NULL COMMENT '联系方式（手机号或微信号）',
  `dormitory`         VARCHAR(100) NOT NULL COMMENT '宿舍地址',
  `brand`             VARCHAR(50)  NOT NULL COMMENT '电脑品牌',
  `model`             VARCHAR(100) DEFAULT '' COMMENT '电脑型号',
  `os`                VARCHAR(50)  NOT NULL COMMENT '操作系统',
  `description`       TEXT         NOT NULL COMMENT '问题描述',
  `images`            JSON         DEFAULT NULL COMMENT '截图URL数组',
  `resolution_method` ENUM('online', 'offline', 'flexible') NOT NULL DEFAULT 'flexible' COMMENT '期望解决方式',
  `status`            ENUM('pending', 'in_progress', 'completed') NOT NULL DEFAULT 'pending' COMMENT '工单状态',
  `assignee`          VARCHAR(50)  DEFAULT NULL COMMENT '处理人姓名',
  `created_at`        DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`        DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_ticket_user` (`user_id`),
  KEY `idx_ticket_status` (`status`),
  KEY `idx_ticket_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='维修工单表';

-- ============================================================
-- 4. 工单留言表
-- ============================================================
CREATE TABLE `ticket_messages` (
  `id`          BIGINT       NOT NULL AUTO_INCREMENT,
  `ticket_id`   VARCHAR(20)  NOT NULL COMMENT '工单号',
  `sender`      ENUM('user', 'admin') NOT NULL COMMENT '发送方',
  `sender_name` VARCHAR(50)  NOT NULL COMMENT '发送人姓名',
  `content`     TEXT         NOT NULL COMMENT '留言内容',
  `created_at`  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_msg_ticket` (`ticket_id`),
  CONSTRAINT `fk_msg_ticket` FOREIGN KEY (`ticket_id`) REFERENCES `tickets`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='工单留言表';

-- ============================================================
-- 5. 公告表
-- ============================================================
CREATE TABLE `announcements` (
  `id`           BIGINT       NOT NULL AUTO_INCREMENT,
  `title`        VARCHAR(200) NOT NULL COMMENT '标题',
  `content`      TEXT         NOT NULL COMMENT '内容（支持Markdown）',
  `summary`      VARCHAR(500) DEFAULT NULL COMMENT '摘要',
  `category`     ENUM('notice', 'knowledge') NOT NULL DEFAULT 'notice' COMMENT '分类',
  `priority`     ENUM('normal', 'important', 'urgent') NOT NULL DEFAULT 'normal' COMMENT '优先级',
  `published_by` VARCHAR(50)  NOT NULL COMMENT '发布者姓名',
  `pinned`       TINYINT(1)   NOT NULL DEFAULT 0 COMMENT '是否置顶',
  `tags`         VARCHAR(255) DEFAULT NULL COMMENT '标签，逗号分隔',
  `created_at`   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_ann_category` (`category`),
  KEY `idx_ann_pinned` (`pinned`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='公告表';

-- ============================================================
-- 初始数据 —— 管理员
-- ============================================================
INSERT INTO `admins` (`username`, `password`, `name`, `role`, `phone`, `specialties`) VALUES
  ('20220114087', '20220114087', '超级管理员', 'super_admin', NULL, '全局管理'),
  ('20220114084', '20220114084', '刘瑞娥',     'technician',  NULL, '软件调试,系统维护'),
  ('20220114102', '20220114102', '雷磊',       'technician',  NULL, '硬件维修,清灰换硅脂');

-- ============================================================
-- 初始数据 —— 学生用户
-- ============================================================
INSERT INTO `users` (`username`, `password`, `name`, `student_id`, `phone`, `wechat`) VALUES
  ('20220114089', '20220114089', '李可威', '20220114089', NULL, NULL),
  ('20220114118', '20220114118', '蒋鼎',   '20220114118', NULL, NULL);

-- ============================================================
-- 打桩数据 —— 工单
-- ============================================================
INSERT INTO `tickets` (`id`, `user_id`, `name`, `student_id`, `contact_type`, `contact`, `dormitory`, `brand`, `model`, `os`, `description`, `images`, `resolution_method`, `status`, `assignee`, `created_at`, `updated_at`) VALUES
  ('WD20260315001', 1, '李可威', '20220114089', 'phone', '13800138001', '慧园二舍512', '联想', '小新Pro 16', 'Windows 11',
   '电脑开机后蓝屏，错误代码CRITICAL_PROCESS_DIED，重启后仍然出现。',
   '[]', 'offline', 'pending', NULL, '2026-03-15 10:30:00', '2026-03-15 10:30:00'),

  ('WD20260314001', 2, '蒋鼎', '20220114118', 'wechat', 'wxid_jd123', '慧园三舍203', '苹果', 'MacBook Air M2', 'macOS',
   'Safari浏览器经常闪退，已尝试重新安装但问题依旧。系统版本为最新。',
   '[]', 'online', 'in_progress', '刘瑞娥', '2026-03-14 14:20:00', '2026-03-16 09:00:00'),

  ('WD20260310001', 1, '李可威', '20220114089', 'phone', '13800138001', '慧园二舍512', '戴尔', '灵越 15', 'Windows 10',
   '电脑运行速度非常慢，开机需要5分钟以上，打开软件也很卡顿。',
   '[]', 'flexible', 'completed', '雷磊', '2026-03-10 08:00:00', '2026-03-12 16:00:00'),

  ('WD20260317001', 1, '李可威', '20220114089', 'phone', '13800138001', '慧园二舍512', '华硕', '天选3', 'Windows 11',
   '玩游戏时频繁死机，温度很高，风扇声音很大。',
   '[]', 'offline', 'pending', NULL, '2026-03-17 20:15:00', '2026-03-17 20:15:00'),

  ('WD20260316001', 2, '蒋鼎', '20220114118', 'wechat', 'wxid_jd123', '慧园三舍203', '惠普', '暗影精灵8', 'Windows 11',
   'WiFi经常断连，其他设备正常，已重装网卡驱动但没效果。',
   '[]', 'online', 'in_progress', '雷磊', '2026-03-16 11:00:00', '2026-03-17 14:00:00');

-- ============================================================
-- 打桩数据 —— 工单留言
-- ============================================================
INSERT INTO `ticket_messages` (`ticket_id`, `sender`, `sender_name`, `content`, `created_at`) VALUES
  ('WD20260314001', 'admin', '刘瑞娥', '你好，请问可以远程连接看一下吗？方便的话加我微信 tech_lre', '2026-03-16 09:00:00'),
  ('WD20260314001', 'user',  '蒋鼎',   '好的，已经加了，随时可以远程。', '2026-03-16 09:30:00'),
  ('WD20260310001', 'admin', '雷磊',   '已检查，硬盘老化严重，建议更换SSD，已帮你清理系统垃圾并优化启动项。', '2026-03-12 16:00:00'),
  ('WD20260316001', 'admin', '雷磊',   '请打开设备管理器截图发一下网卡信息。', '2026-03-17 14:00:00');

-- ============================================================
-- 打桩数据 —— 公告
-- ============================================================
INSERT INTO `announcements` (`title`, `content`, `summary`, `category`, `priority`, `published_by`, `pinned`, `tags`, `created_at`) VALUES
  ('🎉 电脑义诊活动正式启动！',
   '计算机工程学院电脑义诊志愿服务平台已上线，欢迎全校同学提交维修工单，我们将在24小时内响应处理。服务完全免费！\n\n我们的志愿者团队由计算机工程学院的同学们组成，具备专业的硬件维修和软件调试能力。无论是系统崩溃、病毒清理、驱动安装还是硬件故障，都可以通过平台提交工单获取帮助。\n\n服务时间：周一至周五 9:00-21:00，周末 14:00-18:00',
   '平台已上线，欢迎提交维修工单，24小时内响应，完全免费！',
   'notice', 'important', '超级管理员', 1, '活动,公告', '2026-03-01 08:00:00'),

  ('⏰ 本周服务时间调整通知',
   '因期中考试，本周（3月18日-3月22日）线下上门服务时间调整为每天14:00-18:00，线上远程服务不受影响。\n\n请需要线下服务的同学合理安排时间，如有紧急问题可优先选择线上远程方式。',
   '本周线下服务时间调整为14:00-18:00，线上不受影响。',
   'notice', 'normal', '刘瑞娥', 0, '通知', '2026-03-17 10:00:00'),

  ('⚠️ 近期勒索病毒预警',
   '近期校园网内发现勒索病毒传播，请同学们注意：\n\n1. 及时更新系统补丁，开启Windows Update自动更新\n2. 不要打开陌生邮件附件，尤其是.exe、.bat等可执行文件\n3. 重要文件请做好备份，建议使用U盘或云盘\n4. 安装正版杀毒软件并保持更新\n\n如已中招请立即断网并提交工单，我们会第一时间协助处理。',
   '校园网内发现勒索病毒，请注意防范！',
   'notice', 'urgent', '超级管理员', 1, '安全,紧急', '2026-03-18 09:00:00'),

  ('💡 如何给笔记本清灰延长寿命',
   '笔记本电脑使用一段时间后，内部会积累大量灰尘，导致散热效果下降，出现卡顿、死机甚至蓝屏等问题。定期清灰是维护电脑的重要手段。\n\n## 准备工具\n- 十字螺丝刀（建议使用精密螺丝刀套装）\n- 压缩空气罐或小型吹风机\n- 导热硅脂（推荐信越7921或利民TF7）\n- 防静电手套\n\n## 清灰步骤\n1. 关机并断开电源，取下电池（如可拆卸）\n2. 拆下后盖螺丝，小心取下后盖\n3. 用压缩空气吹掉散热器和风扇上的灰尘\n4. 如果需要更换硅脂，擦掉旧硅脂后均匀涂抹新的\n5. 按相反顺序装回\n\n⚠️ 注意：如果你不确定自己能否操作，可以提交工单让我们帮你处理！',
   '教你如何给笔记本清灰，延长电脑使用寿命。',
   'knowledge', 'normal', '雷磊', 0, '硬件,维护', '2026-03-15 14:00:00'),

  ('🛡️ Windows电脑安全防护指南',
   '作为大学生，电脑安全非常重要。以下是一些实用的安全防护建议：\n\n## 1. 系统更新\n保持Windows系统更新是最基本的安全措施。打开设置→Windows Update，开启自动更新。\n\n## 2. 杀毒软件\nWindows 11/10自带的Windows Defender已经足够日常使用，不需要额外安装第三方杀毒软件。\n\n## 3. 浏览器安全\n- 不要随意下载不明来源的软件\n- 认准官网下载\n- 安装uBlock Origin等广告拦截插件\n\n## 4. 密码管理\n- 不要在多个网站使用相同密码\n- 使用密码管理器（如Bitwarden）\n- 开启两步验证\n\n## 5. 数据备份\n重要文件定期备份到云盘或移动硬盘。',
   '实用的Windows电脑安全防护建议，保护你的数据安全。',
   'knowledge', 'normal', '超级管理员', 0, '安全,教程', '2026-03-12 10:00:00'),

  ('🔧 常见蓝屏错误代码及解决方法',
   '蓝屏（BSOD）是Windows系统常见问题，以下是几种常见错误代码及解决方法：\n\n## CRITICAL_PROCESS_DIED\n系统关键进程异常终止。\n- 尝试安全模式启动\n- 运行sfc /scannow修复系统文件\n- 检查最近安装的软件或驱动\n\n## IRQL_NOT_LESS_OR_EQUAL\n通常由驱动程序问题引起。\n- 更新或回滚最近安装的驱动\n- 检查内存条是否松动\n\n## KERNEL_DATA_INPAGE_ERROR\n硬盘读写错误。\n- 检查硬盘健康状态（使用CrystalDiskInfo）\n- 运行chkdsk /f /r修复磁盘\n\n## PAGE_FAULT_IN_NONPAGED_AREA\n内存访问异常。\n- 运行Windows内存诊断工具\n- 清理或更换内存条\n\n如果以上方法都无法解决，请提交工单，我们来帮你！',
   '常见蓝屏错误代码速查和自助解决方法。',
   'knowledge', 'normal', '刘瑞娥', 1, '系统,故障排查', '2026-03-10 16:00:00');

-- ============================================================
-- 完成
-- ============================================================
SELECT '初始化完成！' AS result;
SELECT CONCAT('管理员数量: ', COUNT(*)) AS info FROM admins;
SELECT CONCAT('用户数量: ', COUNT(*)) AS info FROM users;
SELECT CONCAT('工单数量: ', COUNT(*)) AS info FROM tickets;
SELECT CONCAT('留言数量: ', COUNT(*)) AS info FROM ticket_messages;
SELECT CONCAT('公告数量: ', COUNT(*)) AS info FROM announcements;
