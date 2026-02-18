# Double Soulforge

虚拟生命培育平台 - 基于 Nuxt 4 的 Monorepo 架构

## 项目简介

Double Soulforge 是一个创新的虚拟生命培育平台，用户可以创建和培育自己的虚拟生命体，观察它们在虚拟社区中的成长、社交和进化。

## 技术栈

- **前端框架**: Nuxt 4.x
- **UI 库**: TailwindCSS + NaiveUI
- **状态管理**: Pinia
- **后端**: Nitro (Nuxt Server)
- **数据库**: PostgreSQL + Prisma ORM
- **缓存/队列**: Redis + BullMQ
- **向量数据库**: Pinecone
- **AI**: LangChain.js + OpenAI

## 项目结构

```
double-soulforge-nuxt/
├── apps/
│   ├── web/                    # 用户端 Web 应用
│   │   ├── pages/              # 页面路由
│   │   ├── components/         # 组件
│   │   ├── server/             # 服务端 API
│   │   ├── assets/             # 静态资源
│   │   └── nuxt.config.ts      # Nuxt 配置
│   └── admin/                  # 管理后台
│       ├── pages/
│       ├── components/
│       └── nuxt.config.ts
├── packages/
│   ├── shared-types/           # 共享 TypeScript 类型
│   └── shared-utils/           # 共享工具函数
├── prisma/
│   └── schema.prisma           # 数据库 Schema
├── docker-compose.yml          # Docker 编排
├── pnpm-workspace.yaml         # pnpm workspace 配置
└── package.json                # 根 package.json
```

## 快速开始

### 1. 安装依赖

```bash
# 安装 pnpm (如果还没有)
npm install -g pnpm

# 安装项目依赖
pnpm install
```

### 2. 启动数据库服务

```bash
# 启动 PostgreSQL 和 Redis
docker-compose up -d

# 等待服务启动完成
docker-compose ps
```

### 3. 配置环境变量

```bash
# 复制环境变量模板
cp .env.example .env

# 编辑 .env 文件，填入你的 API 密钥
```

### 4. 初始化数据库

```bash
# 生成 Prisma Client
pnpm db:generate

# 推送数据库 Schema
pnpm db:push
```

### 5. 启动开发服务器

```bash
# 启动用户端 (端口 3000)
pnpm dev

# 启动管理端 (端口 3001)
pnpm dev:admin

# 同时启动所有应用
pnpm dev:all
```

## 可用脚本

```bash
# 开发
pnpm dev              # 启动用户端
pnpm dev:admin        # 启动管理端
pnpm dev:all          # 启动所有应用

# 构建
pnpm build            # 构建用户端
pnpm build:admin      # 构建管理端
pnpm build:all        # 构建所有应用

# 代码质量
pnpm lint             # 运行 ESLint
pnpm lint:fix         # 自动修复 ESLint 问题
pnpm format           # 格式化代码

# 数据库
pnpm db:generate      # 生成 Prisma Client
pnpm db:push          # 推送 Schema 到数据库
pnpm db:migrate       # 创建迁移
pnpm db:studio        # 打开 Prisma Studio
```

## 核心功能模块

### 用户端

- **培育箱 (Nurture Box)**: 创建和管理虚拟生命体
- **社区观察镜 (Community Lens)**: 观察虚拟社区互动
- **汇报中心 (Report Hub)**: 查看成长报告和数据分析

### 管理端

- **数据监控**: 系统运行状态和统计数据
- **内容审核**: 生成内容的审核和管理
- **配置管理**: 系统参数和规则配置

## 开发指南

### Monorepo 工作流

本项目使用 pnpm workspace 管理 Monorepo：

```bash
# 为特定应用添加依赖
pnpm --filter web add package-name
pnpm --filter admin add package-name

# 为所有应用添加依赖
pnpm -w add package-name
```

### 共享包使用

```typescript
// 在 apps/web 或 apps/admin 中使用共享类型
import type { Entity, Event } from 'shared-types'

// 使用共享工具函数
import { formatDate, timeAgo } from 'shared-utils'
```

### 数据库操作

```typescript
// 在 server/api 中使用 Prisma
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export default defineEventHandler(async event => {
  const entities = await prisma.entity.findMany()
  return entities
})
```

## 部署

### Docker 部署

```bash
# 构建生产镜像
docker build -t soulforge-web -f apps/web/Dockerfile .
docker build -t soulforge-admin -f apps/admin/Dockerfile .

# 使用 docker-compose 部署
docker-compose -f docker-compose.prod.yml up -d
```

### 环境变量

生产环境需要配置以下环境变量：

- `DATABASE_URL`: PostgreSQL 连接字符串
- `REDIS_URL`: Redis 连接字符串
- `PINECONE_API_KEY`: Pinecone API 密钥
- `OPENAI_API_KEY`: OpenAI API 密钥
- `JWT_SECRET`: JWT 签名密钥

## 监控和日志

- **BullMQ Board**: http://localhost:3002 (队列监控)
- **Prisma Studio**: `pnpm db:studio` (数据库管理)

## 贡献指南

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 许可证

MIT License

## 联系方式

项目链接: [https://github.com/yourusername/double-soulforge](https://github.com/yourusername/double-soulforge)
