# 快速启动指南

## 前置条件

- Node.js 18+
- pnpm 8+
- Docker Desktop (用于运行数据库)

## 首次启动

### 1. 安装依赖

```bash
pnpm install
```

### 2. 配置环境变量

在项目根目录创建 `.env` 文件：

```env
DATABASE_URL="postgresql://soulforge:soulforge_dev_password@localhost:54320/soulforge?schema=public"
REDIS_URL="redis://:soulforge_redis_password@localhost:6379"
```

### 3. 启动数据库服务

```bash
docker-compose up -d
```

等待 5-10 秒让数据库完全启动。

### 4. 初始化数据库

```bash
# 生成 Prisma Client
pnpm db:generate

# 同步数据库结构
pnpm db:push

# 填充种子数据（可选）
pnpm db:seed
```

### 5. 启动开发服务器

```bash
# 启动用户端（端口 3000）
pnpm dev

# 或启动管理端（端口 3001）
pnpm dev:admin

# 或同时启动两个应用
pnpm dev:all
```

## 日常启动流程

每次开发时只需要执行以下步骤：

### 1. 启动数据库

```bash
docker-compose up -d
```

### 2. 启动开发服务器

```bash
# 用户端
pnpm dev

# 或管理端
pnpm dev:admin
```

## 停止服务

### 停止开发服务器

在终端按 `Ctrl + C`

### 停止数据库

```bash
docker-compose down
```

## 访问地址

- **用户端**: http://localhost:3000
- **管理端**: http://localhost:3001
- **BullMQ 监控面板**: http://localhost:3002
- **Prisma Studio** (数据库管理):
  ```bash
  pnpm db:studio
  ```
  访问 http://localhost:5555

## 常用命令

### 数据库相关

```bash
# 生成 Prisma Client
pnpm db:generate

# 同步数据库（开发环境）
pnpm db:push

# 创建迁移（生产环境）
pnpm db:migrate

# 打开数据库管理界面
pnpm db:studio

# 重置数据库并填充种子数据
pnpm db:push && pnpm db:seed
```

### 代码质量

```bash
# 代码检查
pnpm lint

# 自动修复
pnpm lint:fix

# 代码格式化
pnpm format
```

### 构建部署

```bash
# 构建用户端
pnpm build

# 构建管理端
pnpm build:admin

# 构建所有应用
pnpm build:all

# 预览构建结果
pnpm preview
```

## 故障排查

### 数据库连接失败

1. 确认 Docker 容器正在运行：

   ```bash
   docker ps
   ```

2. 检查容器日志：

   ```bash
   docker-compose logs postgres
   ```

3. 重启数据库：
   ```bash
   docker-compose restart postgres
   ```

### 端口被占用

如果端口 3000 或 3001 被占用，可以修改端口：

```bash
# 用户端使用其他端口
PORT=3003 pnpm dev

# 管理端使用其他端口
PORT=3004 pnpm dev:admin
```

### Prisma Client 未生成

如果遇到 Prisma Client 相关错误：

```bash
pnpm db:generate
```

### 清理并重新安装

如果遇到依赖问题：

```bash
# 删除 node_modules
rm -rf node_modules apps/*/node_modules

# 重新安装
pnpm install
```

## 开发技巧

### 1. 使用 Prisma Studio 查看数据

```bash
pnpm db:studio
```

在浏览器中可视化管理数据库数据。

### 2. 查看队列任务

访问 http://localhost:3002 查看 BullMQ 任务队列状态。

### 3. 热重载

开发服务器支持热重载，修改代码后会自动刷新。

### 4. 查看日志

开发服务器的日志会直接显示在终端中。

## 项目结构

```
double-soulforge-nuxt/
├── apps/
│   ├── web/          # 用户端应用
│   └── admin/        # 管理端应用
├── packages/
│   ├── shared-types/ # 共享类型定义
│   └── shared-utils/ # 共享工具函数
├── prisma/
│   ├── schema.prisma # 数据库模型
│   └── seed.ts       # 种子数据
├── docker-compose.yml # Docker 配置
└── .env              # 环境变量（需手动创建）
```

## 下一步

- 查看 [开发计划](./development-plan.md) 了解项目架构
- 查看 [环境搭建指南](./environment-setup-guide.md) 了解详细配置
