-- ============================================================
-- 乌东文旅 - 住宿预订模块（第3组） 数据库初始化脚本
-- 列名使用驼峰命名，与 TypeORM 实体属性名保持一致
-- ============================================================

CREATE DATABASE IF NOT EXISTS wudong_group3
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE wudong_group3;

-- ============================================================
-- 用户表
-- ============================================================
CREATE TABLE IF NOT EXISTS `user` (
  `id`            INT           NOT NULL AUTO_INCREMENT  COMMENT '用户ID',
  `username`      VARCHAR(50)   NOT NULL                 COMMENT '用户名',
  `password`      VARCHAR(255)  NOT NULL                 COMMENT '密码（bcrypt加密）',
  `nickname`      VARCHAR(50)   DEFAULT NULL             COMMENT '昵称',
  `phone`         VARCHAR(20)   DEFAULT NULL             COMMENT '手机号',
  `avatar`        VARCHAR(500)  DEFAULT NULL             COMMENT '头像URL',
  `role`          VARCHAR(20)   DEFAULT 'user'           COMMENT '角色',
  `createdAt`     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updatedAt`     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `isDeleted`     TINYINT       NOT NULL DEFAULT 0       COMMENT '软删除标志',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_username` (`username`),
  KEY `idx_role` (`role`),
  KEY `idx_deleted` (`isDeleted`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- ============================================================
-- 民宿表
-- ============================================================
CREATE TABLE IF NOT EXISTS `homestay` (
  `id`            INT           NOT NULL AUTO_INCREMENT  COMMENT '民宿ID',
  `name`          VARCHAR(100)  NOT NULL                 COMMENT '民宿名称',
  `description`   TEXT          DEFAULT NULL             COMMENT '民宿描述',
  `address`       VARCHAR(255)  NOT NULL                 COMMENT '民宿地址',
  `coverImage`    VARCHAR(500)  DEFAULT NULL             COMMENT '封面图片URL',
  `images`        TEXT          DEFAULT NULL             COMMENT '图片列表',
  `phone`         VARCHAR(20)   DEFAULT NULL             COMMENT '联系电话',
  `starRating`    DECIMAL(2,1)  DEFAULT 0.0             COMMENT '星级评分',
  `status`        TINYINT       DEFAULT 1                COMMENT '状态：1-营业 0-停业',
  `amenities`     JSON          DEFAULT NULL             COMMENT '设施服务',
  `createdAt`     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updatedAt`     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `isDeleted`     TINYINT       NOT NULL DEFAULT 0       COMMENT '软删除标志',
  PRIMARY KEY (`id`),
  KEY `idx_name` (`name`),
  KEY `idx_status` (`status`),
  KEY `idx_deleted` (`isDeleted`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='民宿表';

-- ============================================================
-- 房型表
-- ============================================================
CREATE TABLE IF NOT EXISTS `room_type` (
  `id`            INT           NOT NULL AUTO_INCREMENT  COMMENT '房型ID',
  `homestayId`    INT           NOT NULL                 COMMENT '所属民宿ID',
  `name`          VARCHAR(100)  NOT NULL                 COMMENT '房型名称',
  `description`   TEXT          DEFAULT NULL             COMMENT '房型描述',
  `coverImage`    VARCHAR(500)  DEFAULT NULL             COMMENT '房型封面图',
  `maxGuests`     INT           DEFAULT 1                COMMENT '最大入住人数',
  `bedType`       VARCHAR(50)   DEFAULT NULL             COMMENT '床型',
  `basePrice`     DECIMAL(10,2) NOT NULL                 COMMENT '基准价格',
  `area`          DECIMAL(6,1)  DEFAULT NULL             COMMENT '房间面积',
  `quantity`      INT           DEFAULT 1                COMMENT '房间总数量',
  `amenities`     JSON          DEFAULT NULL             COMMENT '配套设施',
  `createdAt`     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updatedAt`     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `isDeleted`     TINYINT       NOT NULL DEFAULT 0       COMMENT '软删除标志',
  PRIMARY KEY (`id`),
  KEY `idx_homestay` (`homestayId`),
  KEY `idx_deleted` (`isDeleted`),
  CONSTRAINT `fk_room_type_homestay` FOREIGN KEY (`homestayId`) REFERENCES `homestay`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='房型表';

-- ============================================================
-- 房态日历表
-- ============================================================
CREATE TABLE IF NOT EXISTS `room_calendar` (
  `id`            INT           NOT NULL AUTO_INCREMENT  COMMENT '日历ID',
  `roomTypeId`    INT           NOT NULL                 COMMENT '房型ID',
  `date`          DATE          NOT NULL                 COMMENT '日期',
  `stock`         INT           DEFAULT 0                COMMENT '可用库存',
  `price`         DECIMAL(10,2) NOT NULL                 COMMENT '当天价格',
  `isBooked`      TINYINT       DEFAULT 0                COMMENT '是否售罄',
  `createdAt`     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updatedAt`     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `isDeleted`     TINYINT       NOT NULL DEFAULT 0       COMMENT '软删除标志',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_room_type_date` (`roomTypeId`, `date`),
  KEY `idx_date` (`date`),
  KEY `idx_deleted` (`isDeleted`),
  CONSTRAINT `fk_calendar_room_type` FOREIGN KEY (`roomTypeId`) REFERENCES `room_type`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='房态日历表';

-- ============================================================
-- 入住须知表
-- ============================================================
CREATE TABLE IF NOT EXISTS `checkin_info` (
  `id`                INT           NOT NULL AUTO_INCREMENT  COMMENT '须知ID',
  `homestayId`        INT           NOT NULL                 COMMENT '民宿ID',
  `content`           TEXT          DEFAULT NULL             COMMENT '须知内容',
  `checkinTime`       VARCHAR(20)   DEFAULT '14:00'          COMMENT '入住时间',
  `checkoutTime`      VARCHAR(20)   DEFAULT '12:00'          COMMENT '退房时间',
  `cancellationPolicy` VARCHAR(255) DEFAULT NULL             COMMENT '退订政策',
  `otherRules`        JSON          DEFAULT NULL             COMMENT '其他规则',
  `createdAt`         DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updatedAt`         DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `isDeleted`         TINYINT       NOT NULL DEFAULT 0       COMMENT '软删除标志',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_homestay` (`homestayId`),
  KEY `idx_deleted` (`isDeleted`),
  CONSTRAINT `fk_checkin_homestay` FOREIGN KEY (`homestayId`) REFERENCES `homestay`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='入住须知表';

-- ============================================================
-- 订单表
-- ============================================================
CREATE TABLE IF NOT EXISTS `booking_order` (
  `id`                  INT           NOT NULL AUTO_INCREMENT  COMMENT '订单ID',
  `orderNo`             VARCHAR(32)   NOT NULL                 COMMENT '订单编号',
  `userId`              INT           NOT NULL                 COMMENT '用户ID',
  `homestayId`          INT           NOT NULL                 COMMENT '民宿ID',
  `roomTypeId`          INT           NOT NULL                 COMMENT '房型ID',
  `homestayName`        VARCHAR(100)  NOT NULL                 COMMENT '民宿名称',
  `roomTypeName`        VARCHAR(100)  NOT NULL                 COMMENT '房型名称',
  `checkinDate`         DATE          NOT NULL                 COMMENT '入住日期',
  `checkoutDate`        DATE          NOT NULL                 COMMENT '离店日期',
  `guests`              INT           DEFAULT 1                COMMENT '入住人数',
  `nights`              INT           DEFAULT 0                COMMENT '入住晚数',
  `totalPrice`          DECIMAL(10,2) NOT NULL                 COMMENT '总价',
  `status`              VARCHAR(20)   DEFAULT 'pending'        COMMENT '订单状态',
  `cancellationPolicy`  VARCHAR(255)  DEFAULT NULL             COMMENT '退订政策',
  `remark`              TEXT          DEFAULT NULL             COMMENT '备注',
  `createdAt`           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updatedAt`           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `isDeleted`           TINYINT       NOT NULL DEFAULT 0       COMMENT '软删除标志',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_order_no` (`orderNo`),
  KEY `idx_user` (`userId`),
  KEY `idx_homestay` (`homestayId`),
  KEY `idx_status` (`status`),
  KEY `idx_dates` (`checkinDate`, `checkoutDate`),
  KEY `idx_deleted` (`isDeleted`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单表';

-- ============================================================
-- 测试数据
-- ============================================================

-- 用户（密码均为 123456 的 bcrypt 哈希）
INSERT INTO `user` (`id`, `username`, `password`, `nickname`, `role`) VALUES
(1, 'admin',   '$2a$10$4M7pTY/8k0v6X0mGPasSTumNDG/T/zSMwtCNcynvxUvNBn2Tr6qjO', '管理员', 'admin'),
(2, 'zhangsan', '$2a$10$4M7pTY/8k0v6X0mGPasSTumNDG/T/zSMwtCNcynvxUvNBn2Tr6qjO', '张三',   'user'),
(3, 'lisi',     '$2a$10$4M7pTY/8k0v6X0mGPasSTumNDG/T/zSMwtCNcynvxUvNBn2Tr6qjO', '李四',   'user');

-- 民宿
INSERT INTO `homestay` (`id`, `name`, `description`, `address`, `coverImage`, `phone`, `starRating`, `status`, `amenities`) VALUES
(1, '苗寨竹韵居', '坐落于苗寨深处的竹制民宿，推窗即景，听风入眠。', '贵州省黔东南州西江千户苗寨核心区', 'https://picsum.photos/seed/hs1/800/400', '13988886666', 4.5, 1, '{\"wifi\": true, \"parking\": true, \"breakfast\": true, \"ac\": true, \"hotWater\": true}'),
(2, '梯田云宿', '位于梯田之巅，清晨看云海翻涌，夜晚观星空璀璨。', '贵州省黔东南州加榜梯田景区旁', 'https://picsum.photos/seed/hs2/800/400', '13988887777', 4.8, 1, '{\"wifi\": true, \"parking\": false, \"breakfast\": true, \"ac\": true, \"hotWater\": true}'),
(3, '风雨桥客栈', '依风雨桥而建，苗家吊脚楼风格。', '贵州省黔东南州肇兴侗寨', 'https://picsum.photos/seed/hs3/800/400', '13988888888', 4.2, 1, '{\"wifi\": true, \"parking\": true, \"breakfast\": false, \"ac\": true, \"hotWater\": true}');

-- 房型
INSERT INTO `room_type` (`id`, `homestayId`, `name`, `description`, `maxGuests`, `bedType`, `basePrice`, `area`, `quantity`, `amenities`) VALUES
(1, 1, '山景大床房', '落地窗直面山景，1.8m舒适大床', 2, '1.8m大床', 388.00, 35.0, 5, '[\"空调\", \"独立卫浴\", \"电视\", \"热水壶\"]'),
(2, 1, '双床家庭房', '两张1.5m双人床，适合亲子家庭', 4, '1.5m双床', 488.00, 45.0, 3, '[\"空调\", \"独立卫浴\", \"电视\", \"沙发\"]'),
(3, 2, '云海观景房', '270度全景落地窗，云海尽收眼底', 2, '1.8m大床', 588.00, 40.0, 4, '[\"空调\", \"独立卫浴\", \"浴缸\", \"迷你吧\"]'),
(4, 2, '星空阁楼房', '顶层阁楼设计，天窗观星', 2, '1.5m大床', 428.00, 28.0, 2, '[\"空调\", \"独立卫浴\", \"天窗\"]'),
(5, 3, '标准双床房', '简洁舒适的苗家风格房间', 2, '1.2m双床', 268.00, 30.0, 8, '[\"空调\", \"独立卫浴\", \"电视\"]'),
(6, 3, '阳台大床房', '带独立阳台，可观风雨桥夜景', 2, '1.8m大床', 328.00, 38.0, 4, '[\"空调\", \"独立卫浴\", \"阳台\", \"茶几\"]');

-- 房态日历数据（未来30天）
INSERT INTO `room_calendar` (`roomTypeId`, `date`, `stock`, `price`, `isBooked`)
SELECT
  rt.id,
  DATE_ADD('2026-07-01', INTERVAL days.n DAY),
  rt.quantity,
  rt.basePrice,
  0
FROM room_type rt
CROSS JOIN (
  SELECT 0 AS n UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4
  UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9
  UNION SELECT 10 UNION SELECT 11 UNION SELECT 12 UNION SELECT 13 UNION SELECT 14
  UNION SELECT 15 UNION SELECT 16 UNION SELECT 17 UNION SELECT 18 UNION SELECT 19
  UNION SELECT 20 UNION SELECT 21 UNION SELECT 22 UNION SELECT 23 UNION SELECT 24
  UNION SELECT 25 UNION SELECT 26 UNION SELECT 27 UNION SELECT 28 UNION SELECT 29
) days;

-- 入住须知
INSERT INTO `checkin_info` (`homestayId`, `content`, `checkinTime`, `checkoutTime`, `cancellationPolicy`) VALUES
(1, '1. 请携带有效身份证件办理入住\n2. 民宿内禁止吸烟，违者罚款200元\n3. 请勿大声喧哗，23:00后保持安静', '14:00', '12:00', '入住前3天可免费取消；前1-3天取消收取50%；当天取消收取100%'),
(2, '1. 山区温差大，建议携带外套\n2. 观景房日出时间为6:00左右\n3. 免费提供苗族特色早餐（8:00-9:30）', '14:00', '12:00', '入住前7天可免费取消；前3-7天取消收取30%'),
(3, '1. 风雨桥客栈为纯木质结构，请注意防火\n2. 民宿位于景区内，需自行购买景区门票', '14:00', '12:00', '入住前1天可免费取消；当天取消收取80%');

-- 订单
INSERT INTO `booking_order` (`orderNo`, `userId`, `homestayId`, `roomTypeId`, `homestayName`, `roomTypeName`, `checkinDate`, `checkoutDate`, `guests`, `nights`, `totalPrice`, `status`) VALUES
('BK20260701A1B2C3', 2, 1, 1, '苗寨竹韵居', '山景大床房', '2026-07-05', '2026-07-07', 2, 2, 776.00, 'confirmed'),
('BK20260703D4E5F6', 3, 2, 3, '梯田云宿', '云海观景房', '2026-07-10', '2026-07-12', 2, 2, 1176.00, 'pending');
