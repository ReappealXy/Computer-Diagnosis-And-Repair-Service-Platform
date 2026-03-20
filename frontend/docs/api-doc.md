# 高校电脑义诊平台 — 接口文档

> 所有接口统一返回格式（Result 风格）：
>
> ```json
> {
>   "code": 200,
>   "message": "success",
>   "data": <T>
> }
> ```
>
> 异常时：
> ```json
> {
>   "code": 400,       // 或 401, 403, 404, 500
>   "message": "错误描述",
>   "data": null
> }
> ```

## 基础信息

| 项目       | 值                                |
|----------|----------------------------------|
| Base URL | `/api`                            |
| 认证方式   | Bearer Token（放在 `Authorization` 请求头） |
| 内容类型   | `application/json`                |

---

## 一、认证模块

### 1.1 用户登录

```
POST /api/auth/login
```

**请求体：**
```json
{
  "username": "20220114089",
  "password": "20220114089"
}
```
> `username` 支持学号或用户名登录。

**成功响应：**
```json
{
  "code": 200,
  "message": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiJ9...",
    "user": {
      "id": 4,
      "username": "20220114089",
      "name": "李可威",
      "studentId": "20220114089",
      "phone": null,
      "wechat": null
    }
  }
}
```

**失败响应：**
```json
{
  "code": 401,
  "message": "用户名或密码错误",
  "data": null
}
```

---

### 1.2 用户注册

```
POST /api/auth/register
```

**请求体：**
```json
{
  "name": "张三",
  "studentId": "20220114200",
  "username": "20220114200",
  "password": "20220114200",
  "phone": "13800138000",
  "wechat": ""
}
```

**成功响应：**
```json
{
  "code": 200,
  "message": "注册成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiJ9...",
    "user": {
      "id": 6,
      "username": "20220114200",
      "name": "张三",
      "studentId": "20220114200",
      "phone": "13800138000",
      "wechat": null
    }
  }
}
```

**失败响应（学号已存在）：**
```json
{
  "code": 400,
  "message": "该学号已注册",
  "data": null
}
```

---

### 1.3 管理员登录

```
POST /api/auth/admin/login
```

**请求体：**
```json
{
  "username": "20220114087",
  "password": "20220114087"
}
```

**成功响应：**
```json
{
  "code": 200,
  "message": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiJ9...",
    "admin": {
      "id": 1,
      "username": "20220114087",
      "name": "超级管理员",
      "role": "super_admin",
      "phone": null,
      "specialties": ["全局管理"]
    }
  }
}
```

---

### 1.4 获取当前用户信息

```
GET /api/auth/me
```

> 需要 `Authorization: Bearer <token>`

**成功响应：**
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 4,
    "username": "20220114089",
    "name": "李可威",
    "studentId": "20220114089",
    "phone": null,
    "wechat": null
  }
}
```

---

### 1.5 退出登录

```
POST /api/auth/logout
```

> 需要 `Authorization: Bearer <token>`

**成功响应：**
```json
{
  "code": 200,
  "message": "已退出",
  "data": null
}
```

---

## 二、工单模块

### 2.1 获取所有工单（管理员用）

```
GET /api/tickets?status=pending&search=蓝屏&page=1&pageSize=10
```

> 需要管理员 Token。

**Query 参数：**

| 参数       | 类型     | 必填 | 说明                                    |
|----------|--------|----|-----------------------------------------|
| status   | string | 否  | 筛选状态：`pending` / `in_progress` / `completed` |
| search   | string | 否  | 搜索关键词（匹配工单号、姓名、描述）           |
| page     | number | 否  | 页码，默认 1                              |
| pageSize | number | 否  | 每页条数，默认 10                           |

**成功响应：**
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "total": 5,
    "list": [
      {
        "id": "WD20260301001",
        "userId": 4,
        "name": "李可威",
        "studentId": "20220114089",
        "contactType": "phone",
        "contact": "13800138001",
        "dormitory": "慧园二舍512",
        "brand": "联想",
        "model": "小新Pro 16",
        "os": "Windows 11",
        "description": "电脑开机后蓝屏...",
        "images": [],
        "resolutionMethod": "offline",
        "status": "pending",
        "assignee": null,
        "createdAt": "2026-03-15T10:30:00Z",
        "updatedAt": "2026-03-15T10:30:00Z",
        "messages": []
      }
    ]
  }
}
```

---

### 2.2 根据工单号查询工单

```
GET /api/tickets/{id}
```

> 不需要登录（用户端工单查询页使用）。

**路径参数：**

| 参数 | 说明        |
|-----|-----------|
| id  | 工单号，如 `WD20260301001` |

**成功响应：**
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": "WD20260301002",
    "userId": 5,
    "name": "蒋鼎",
    "studentId": "20220114118",
    "contactType": "wechat",
    "contact": "wxid_jd123",
    "dormitory": "慧园三舍203",
    "brand": "苹果",
    "model": "MacBook Air M2",
    "os": "macOS",
    "description": "Safari浏览器经常闪退...",
    "images": [],
    "resolutionMethod": "online",
    "status": "in_progress",
    "assignee": "刘瑞娥",
    "createdAt": "2026-03-14T14:20:00Z",
    "updatedAt": "2026-03-16T09:00:00Z",
    "messages": [
      {
        "id": 1,
        "ticketId": "WD20260301002",
        "sender": "admin",
        "senderName": "刘瑞娥",
        "content": "你好，请问可以远程连接看一下吗？",
        "createdAt": "2026-03-16T09:00:00Z"
      }
    ]
  }
}
```

**工单不存在：**
```json
{
  "code": 404,
  "message": "工单不存在",
  "data": null
}
```

---

### 2.3 获取当前用户的工单列表

```
GET /api/tickets/mine
```

> 需要用户 Token，后端根据 Token 中的 userId 查询。

**成功响应：**
```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "id": "WD20260301001",
      "name": "李可威",
      "status": "pending",
      "brand": "联想",
      "model": "小新Pro 16",
      "os": "Windows 11",
      "description": "电脑开机后蓝屏...",
      "assignee": null,
      "createdAt": "2026-03-15T10:30:00Z",
      "messages": []
    }
  ]
}
```

---

### 2.4 提交工单

```
POST /api/tickets
```

> 需要用户 Token（后端自动关联 userId）。

**请求体：**
```json
{
  "name": "李可威",
  "studentId": "20220114089",
  "contactType": "phone",
  "contact": "13800138001",
  "dormitory": "慧园二舍512",
  "brand": "联想",
  "model": "小新Pro 16",
  "os": "Windows 11",
  "description": "电脑开机后蓝屏，错误代码CRITICAL_PROCESS_DIED",
  "images": ["data:image/png;base64,..."],
  "resolutionMethod": "offline"
}
```

> `images` 为 Base64 编码的图片数组，后端应存储至文件系统或OSS并返回URL。
> 后端自动生成工单号（格式 `WD` + 日期 + 3位随机数）。

**成功响应：**
```json
{
  "code": 200,
  "message": "工单提交成功",
  "data": {
    "id": "WD20260319001",
    "userId": 4,
    "name": "李可威",
    "status": "pending",
    "createdAt": "2026-03-19T10:30:00Z",
    "updatedAt": "2026-03-19T10:30:00Z",
    "messages": []
  }
}
```

---

### 2.5 更新工单（管理员）

```
PUT /api/tickets/{id}
```

> 需要管理员 Token。

**请求体（按需传递）：**
```json
{
  "status": "in_progress",
  "assignee": "刘瑞娥"
}
```

| 字段       | 类型     | 说明                                          |
|----------|--------|---------------------------------------------|
| status   | string | 可选，`pending` / `in_progress` / `completed`   |
| assignee | string | 可选，技术人员姓名，传空字符串表示取消指派            |

**成功响应：**
```json
{
  "code": 200,
  "message": "工单已更新",
  "data": {
    "id": "WD20260301001",
    "status": "in_progress",
    "assignee": "刘瑞娥",
    "updatedAt": "2026-03-19T11:00:00Z"
  }
}
```

---

### 2.6 添加工单留言

```
POST /api/tickets/{id}/messages
```

> 需要 Token（用户或管理员均可）。后端根据 Token 自动判断 sender 类型和 senderName。

**请求体：**
```json
{
  "content": "你好，已经加了微信，随时可以远程。"
}
```

**成功响应：**
```json
{
  "code": 200,
  "message": "留言发送成功",
  "data": {
    "id": 3,
    "ticketId": "WD20260301002",
    "sender": "user",
    "senderName": "蒋鼎",
    "content": "你好，已经加了微信，随时可以远程。",
    "createdAt": "2026-03-19T11:30:00Z"
  }
}
```

---

## 三、用户管理模块（超级管理员用）

### 3.1 获取所有普通用户

```
GET /api/users
```

> 需要超级管理员 Token。

**成功响应：**
```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "id": 4,
      "username": "20220114089",
      "name": "李可威",
      "studentId": "20220114089",
      "phone": null,
      "wechat": null
    },
    {
      "id": 5,
      "username": "20220114118",
      "name": "蒋鼎",
      "studentId": "20220114118",
      "phone": null,
      "wechat": null
    }
  ]
}
```

---

### 3.2 添加用户

```
POST /api/users
```

> 需要超级管理员 Token。

**请求体：**
```json
{
  "username": "20220114200",
  "name": "张三",
  "studentId": "20220114200",
  "password": "20220114200",
  "phone": "13800138000",
  "wechat": ""
}
```

**成功响应：**
```json
{
  "code": 200,
  "message": "用户添加成功",
  "data": {
    "id": 6,
    "username": "20220114200",
    "name": "张三",
    "studentId": "20220114200",
    "phone": "13800138000",
    "wechat": null
  }
}
```

---

### 3.3 更新用户

```
PUT /api/users/{id}
```

> 需要超级管理员 Token。

**请求体（按需传递）：**
```json
{
  "name": "张三丰",
  "phone": "13900139000",
  "wechat": "wxid_zsf"
}
```

**成功响应：**
```json
{
  "code": 200,
  "message": "用户信息已更新",
  "data": {
    "id": 6,
    "username": "20220114200",
    "name": "张三丰",
    "studentId": "20220114200",
    "phone": "13900139000",
    "wechat": "wxid_zsf"
  }
}
```

---

### 3.4 删除用户

```
DELETE /api/users/{id}
```

> 需要超级管理员 Token。

**成功响应：**
```json
{
  "code": 200,
  "message": "用户已删除",
  "data": null
}
```

---

### 3.5 重置用户密码

```
POST /api/users/{id}/reset-password
```

> 需要超级管理员 Token。

**请求体：**
```json
{
  "newPassword": "123456"
}
```

**成功响应：**
```json
{
  "code": 200,
  "message": "密码已重置",
  "data": null
}
```

---

### 3.6 提升用户为技术人员

```
POST /api/users/{id}/promote
```

> 需要超级管理员 Token。
> 后端逻辑：将该用户从 `users` 表移至 `admins` 表（role = 'technician'），或添加角色关联。

**成功响应：**
```json
{
  "code": 200,
  "message": "已提升为技术人员",
  "data": {
    "id": 7,
    "username": "20220114089",
    "name": "李可威",
    "role": "technician",
    "phone": null,
    "specialties": []
  }
}
```

---

## 四、管理员/技术人员管理模块

### 4.1 获取所有管理员

```
GET /api/admins
```

> 需要超级管理员 Token。

**成功响应：**
```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "id": 1,
      "username": "20220114087",
      "name": "超级管理员",
      "role": "super_admin",
      "phone": null,
      "specialties": ["全局管理"]
    },
    {
      "id": 2,
      "username": "20220114084",
      "name": "刘瑞娥",
      "role": "technician",
      "phone": null,
      "specialties": ["软件调试", "系统维护"]
    }
  ]
}
```

---

### 4.2 仅获取技术人员列表

```
GET /api/admins/technicians
```

> 需要管理员 Token。用于工单指派时的下拉列表。

**成功响应：**
```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "id": 2,
      "username": "20220114084",
      "name": "刘瑞娥",
      "role": "technician",
      "phone": null,
      "specialties": ["软件调试", "系统维护"]
    },
    {
      "id": 3,
      "username": "20220114102",
      "name": "雷磊",
      "role": "technician",
      "phone": null,
      "specialties": ["硬件维修", "清灰换硅脂"]
    }
  ]
}
```

---

### 4.3 根据姓名查找管理员

```
GET /api/admins/by-name/{name}
```

> 不需要特殊权限（用于用户端查看处理人联系方式）。

**成功响应：**
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 2,
    "username": "20220114084",
    "name": "刘瑞娥",
    "role": "technician",
    "phone": "13900000002",
    "specialties": ["软件调试", "系统维护"]
  }
}
```

---

### 4.4 添加技术人员

```
POST /api/admins
```

> 需要超级管理员 Token。

**请求体：**
```json
{
  "username": "20220114300",
  "name": "新技术员",
  "password": "20220114300",
  "phone": "13700137000",
  "specialties": ["网络调试", "驱动安装"]
}
```

**成功响应：**
```json
{
  "code": 200,
  "message": "技术人员添加成功",
  "data": {
    "id": 8,
    "username": "20220114300",
    "name": "新技术员",
    "role": "technician",
    "phone": "13700137000",
    "specialties": ["网络调试", "驱动安装"]
  }
}
```

---

### 4.5 更新管理员信息

```
PUT /api/admins/{id}
```

> 需要超级管理员 Token。

**请求体（按需传递）：**
```json
{
  "name": "刘瑞娥",
  "phone": "13900000099",
  "specialties": ["软件调试", "系统维护", "网络排查"]
}
```

**成功响应：**
```json
{
  "code": 200,
  "message": "信息已更新",
  "data": {
    "id": 2,
    "username": "20220114084",
    "name": "刘瑞娥",
    "role": "technician",
    "phone": "13900000099",
    "specialties": ["软件调试", "系统维护", "网络排查"]
  }
}
```

---

### 4.6 删除管理员

```
DELETE /api/admins/{id}
```

> 需要超级管理员 Token。不能删除自己。

**成功响应：**
```json
{
  "code": 200,
  "message": "管理员已删除",
  "data": null
}
```

---

### 4.7 重置管理员密码

```
POST /api/admins/{id}/reset-password
```

> 需要超级管理员 Token。

**请求体：**
```json
{
  "newPassword": "123456"
}
```

**成功响应：**
```json
{
  "code": 200,
  "message": "密码已重置",
  "data": null
}
```

---

## 五、公告管理模块

### 5.1 获取所有公告

```
GET /api/announcements?category=notice&search=勒索病毒
```

> 不需要登录（公开接口）。返回结果按 `pinned DESC, created_at DESC` 排序。

**Query 参数：**

| 参数       | 类型     | 必填 | 说明                           |
|----------|--------|----|-----------------------------|
| category | string | 否  | `notice` 或 `knowledge`       |
| search   | string | 否  | 搜索标题、内容、标签               |

**成功响应：**
```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "id": 1,
      "title": "🎉 电脑义诊活动正式启动！",
      "content": "计算机工程学院电脑义诊志愿服务平台已上线...",
      "summary": "平台已上线，欢迎提交维修工单",
      "category": "notice",
      "priority": "important",
      "publishedBy": "超级管理员",
      "createdAt": "2026-03-01T08:00:00Z",
      "pinned": true,
      "tags": ["活动", "公告"]
    }
  ]
}
```

---

### 5.2 根据ID获取公告详情

```
GET /api/announcements/{id}
```

> 不需要登录。

**成功响应：**
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 1,
    "title": "🎉 电脑义诊活动正式启动！",
    "content": "完整的Markdown内容...",
    "summary": "平台已上线，欢迎提交维修工单",
    "category": "notice",
    "priority": "important",
    "publishedBy": "超级管理员",
    "createdAt": "2026-03-01T08:00:00Z",
    "pinned": true,
    "tags": ["活动", "公告"]
  }
}
```

---

### 5.3 发布公告

```
POST /api/announcements
```

> 需要管理员 Token。`publishedBy` 由后端根据 Token 自动填充。

**请求体：**
```json
{
  "title": "新公告标题",
  "content": "公告正文，支持 **Markdown** 格式",
  "summary": "一句话摘要（可选）",
  "category": "notice",
  "priority": "normal",
  "tags": ["通知"]
}
```

**成功响应：**
```json
{
  "code": 200,
  "message": "公告发布成功",
  "data": {
    "id": 7,
    "title": "新公告标题",
    "content": "公告正文...",
    "category": "notice",
    "priority": "normal",
    "publishedBy": "超级管理员",
    "createdAt": "2026-03-19T12:00:00Z",
    "pinned": false,
    "tags": ["通知"]
  }
}
```

---

### 5.4 更新公告

```
PUT /api/announcements/{id}
```

> 需要管理员 Token。

**请求体（按需传递）：**
```json
{
  "title": "更新后的标题",
  "content": "更新后的内容",
  "priority": "important"
}
```

**成功响应：**
```json
{
  "code": 200,
  "message": "公告已更新",
  "data": { ... }
}
```

---

### 5.5 删除公告

```
DELETE /api/announcements/{id}
```

> 需要管理员 Token。

**成功响应：**
```json
{
  "code": 200,
  "message": "公告已删除",
  "data": null
}
```

---

### 5.6 切换公告置顶状态

```
POST /api/announcements/{id}/toggle-pin
```

> 需要管理员 Token。

**成功响应：**
```json
{
  "code": 200,
  "message": "已置顶",
  "data": {
    "id": 1,
    "pinned": true
  }
}
```

---

## 六、统计模块

### 6.1 获取工单统计概览

```
GET /api/stats/overview
```

> 需要管理员 Token。

**成功响应：**
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "total": 15,
    "pending": 4,
    "inProgress": 5,
    "completed": 6,
    "completionRate": 40,
    "avgResponseHours": 2.5
  }
}
```

---

### 6.2 获取工单趋势数据（近7天）

```
GET /api/stats/week-trend
```

> 需要管理员 Token。

**成功响应：**
```json
{
  "code": 200,
  "message": "success",
  "data": [
    { "date": "3/13", "newCount": 2, "completedCount": 1 },
    { "date": "3/14", "newCount": 3, "completedCount": 2 },
    { "date": "3/15", "newCount": 1, "completedCount": 0 },
    { "date": "3/16", "newCount": 4, "completedCount": 3 },
    { "date": "3/17", "newCount": 2, "completedCount": 1 },
    { "date": "3/18", "newCount": 1, "completedCount": 1 },
    { "date": "3/19", "newCount": 0, "completedCount": 0 }
  ]
}
```

---

### 6.3 获取技术人员工作量排行

```
GET /api/stats/tech-workload
```

> 需要管理员 Token。

**成功响应：**
```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "name": "刘瑞娥",
      "total": 5,
      "pending": 0,
      "inProgress": 2,
      "completed": 3
    },
    {
      "name": "雷磊",
      "total": 3,
      "pending": 1,
      "inProgress": 1,
      "completed": 1
    }
  ]
}
```

---

## 七、接口权限总览

| 接口                                    | 游客 | 用户 | 技术人员 | 超管 |
|---------------------------------------|------|------|----------|------|
| `POST /auth/login`                    | ✅    |      |          |      |
| `POST /auth/register`                 | ✅    |      |          |      |
| `POST /auth/admin/login`              | ✅    |      |          |      |
| `GET  /auth/me`                       |      | ✅    | ✅        | ✅    |
| `POST /auth/logout`                   |      | ✅    | ✅        | ✅    |
| `GET  /tickets` (列表+筛选)            |      |      | ✅        | ✅    |
| `GET  /tickets/{id}`                  | ✅    | ✅    | ✅        | ✅    |
| `GET  /tickets/mine`                  |      | ✅    |          |      |
| `POST /tickets`                       |      | ✅    |          |      |
| `PUT  /tickets/{id}`                  |      |      | ✅ *     | ✅    |
| `POST /tickets/{id}/messages`         |      | ✅    | ✅        | ✅    |
| `GET  /users`                         |      |      |          | ✅    |
| `POST /users`                         |      |      |          | ✅    |
| `PUT  /users/{id}`                    |      |      |          | ✅    |
| `DELETE /users/{id}`                  |      |      |          | ✅    |
| `POST /users/{id}/reset-password`     |      |      |          | ✅    |
| `POST /users/{id}/promote`           |      |      |          | ✅    |
| `GET  /admins`                        |      |      |          | ✅    |
| `GET  /admins/technicians`            |      |      | ✅        | ✅    |
| `GET  /admins/by-name/{name}`         | ✅    | ✅    | ✅        | ✅    |
| `POST /admins`                        |      |      |          | ✅    |
| `PUT  /admins/{id}`                   |      |      |          | ✅    |
| `DELETE /admins/{id}`                 |      |      |          | ✅    |
| `POST /admins/{id}/reset-password`    |      |      |          | ✅    |
| `GET  /announcements`                 | ✅    | ✅    | ✅        | ✅    |
| `GET  /announcements/{id}`            | ✅    | ✅    | ✅        | ✅    |
| `POST /announcements`                 |      |      | ✅        | ✅    |
| `PUT  /announcements/{id}`            |      |      | ✅        | ✅    |
| `DELETE /announcements/{id}`          |      |      | ✅        | ✅    |
| `POST /announcements/{id}/toggle-pin` |      |      | ✅        | ✅    |
| `GET  /stats/overview`               |      |      | ✅        | ✅    |
| `GET  /stats/week-trend`             |      |      | ✅        | ✅    |
| `GET  /stats/tech-workload`          |      |      | ✅        | ✅    |

> ✅ * 技术人员只能修改分配给自己或未分配的工单。

---

## 八、错误码说明

| code | 说明         |
|------|------------|
| 200  | 成功         |
| 400  | 参数错误 / 业务异常 |
| 401  | 未登录 / Token 失效 |
| 403  | 无权限        |
| 404  | 资源不存在      |
| 500  | 服务器内部错误    |
