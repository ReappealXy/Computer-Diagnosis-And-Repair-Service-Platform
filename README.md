# Computer Diagnosis And Repair Service Platform

## 项目简介

计算机诊断与维修服务平台是一个面向校园的计算机技术支持服务系统，为用户提供计算机故障诊断、维修服务预约、技术支持等功能。

## 项目结构

```
ComputerDiagnosisAndRepairServicePlatform/
├── frontend/          # 前端项目
├── backend/           # 后端项目
└── README.md          # 项目说明文档
```

## 技术栈

### 前端 (Frontend)

- **框架**: React 18.3 + TypeScript
- **构建工具**: Vite 5.4
- **UI组件库**: Radix UI + Tailwind CSS
- **状态管理**: TanStack Query (React Query)
- **路由**: React Router DOM 6.30
- **表单处理**: React Hook Form + Zod
- **图表**: Recharts
- **动画**: Framer Motion
- **测试**: Vitest + Testing Library

**主要依赖**:
- `react` & `react-dom`: 核心框架
- `@radix-ui/*`: UI组件库
- `tailwindcss`: CSS框架
- `@tanstack/react-query`: 数据请求和状态管理
- `react-router-dom`: 路由管理
- `react-hook-form` + `zod`: 表单处理和验证
- `lucide-react`: 图标库

### 后端 (Backend)

- **框架**: Spring Boot 3.5.12
- **Java版本**: JDK 17
- **数据库**: MySQL
- **ORM框架**: MyBatis-Plus 3.5.5
- **认证授权**: Spring Security + JWT
- **构建工具**: Maven
- **简化开发**: Lombok

**主要依赖**:
- `spring-boot-starter-web`: Web开发
- `mysql-connector-j`: MySQL数据库驱动
- `mybatis-plus-spring-boot3-starter`: MyBatis-Plus增强ORM
- `spring-boot-starter-security`: Spring Security安全框架
- `jjwt`: JWT Token生成和验证
- `lombok`: 代码简化

## 项目功能

### 前端功能模块

- **首页 (Index)**: 平台主页展示
- **公告管理 (Notices)**: 公告信息展示
- **用户模块 (user)**: 用户相关功能
- **管理员模块 (admin)**: 管理员后台功能
- **UI组件库**: 可复用的UI组件

### 后端功能模块

- **用户认证**: 基于JWT的用户登录认证
- **权限管理**: Spring Security实现角色权限控制
- **数据服务**: RESTful API接口
- **数据持久化**: MyBatis-Plus操作MySQL数据库

## 快速开始

### 前端启动

```bash
cd frontend

# 安装依赖
npm install

# 开发模式启动
npm run dev

# 生产构建
npm run build

# 运行测试
npm run test
```

### 后端启动

```bash
cd backend

# Maven构建
mvn clean install

# 启动应用
mvn spring-boot:run
```

## 开发指南

### 前端开发

1. 开发服务器默认运行在 `http://localhost:5173`
2. 代码风格检查: `npm run lint`
3. 测试: `npm run test` 或 `npm run test:watch`

### 后端开发

1. 确保已安装JDK 17和MySQL数据库
2. 配置数据库连接信息
3. 运行主类: `xin.rexy.backend.BackendApplication`

## 环境配置

### 前端环境变量

参考 `frontend/.env.example` 文件配置环境变量

### 后端配置

在 `backend/src/main/resources/application.properties` 或 `application.yml` 中配置:
- MySQL数据库连接信息
- JWT密钥配置
- 其他应用配置

## 测试

### 前端测试

```bash
cd frontend
npm run test          # 运行测试
npm run test:watch    # 监听模式
```

### 后端测试

```bash
cd backend
mvn test
```

## 构建部署

### 前端构建

```bash
cd frontend
npm run build        # 生产构建
npm run build:dev    # 开发环境构建
```

构建产物位于 `frontend/dist` 目录

### 后端构建

```bash
cd backend
mvn clean package
```

构建产物位于 `backend/target` 目录

## 项目特点

- **现代化技术栈**: 使用React 18和Spring Boot 3等最新技术
- **类型安全**: TypeScript提供完整的类型支持
- **组件化开发**: 基于Radix UI的组件库，支持高度定制
- **响应式设计**: Tailwind CSS实现响应式布局
- **状态管理**: React Query简化数据请求和缓存
- **表单验证**: React Hook Form + Zod提供强大的表单处理能力
- **安全认证**: Spring Security + JWT实现安全的用户认证
- **高效ORM**: MyBatis-Plus简化数据库操作

## 许可证

本项目仅供学习和研究使用。

## 贡献指南

欢迎提交Issue和Pull Request参与项目开发。

## 联系方式

如有问题或建议，请通过Issue联系项目维护者。
