# 环境变量配置指南

本文档详细说明如何配置 Double Soulforge 项目的环境变量。

---

## 📋 快速开始

### 1. 复制环境变量模板

```bash
cp .env.example .env
```

### 2. 编辑 .env 文件

使用你喜欢的编辑器打开 `.env` 文件：

```bash
# Windows
notepad .env

# 或使用 VS Code
code .env
```

---

## 🔧 配置项详解

### 1. 数据库配置 (必需)

#### DATABASE_URL

PostgreSQL 数据库连接字符串。

**开发环境** (使用 Docker Compose):

```env
DATABASE_URL="postgresql://soulforge:soulforge_dev_password@localhost:5432/soulforge"
```

**格式说明**:

```
postgresql://[用户名]:[密码]@[主机]:[端口]/[数据库名]
```

**生产环境示例**:

```env
DATABASE_URL="postgresql://prod_user:strong_password@db.example.com:5432/soulforge_prod"
```

> ⚠️ **注意**: 这个配置必须与 `docker-compose.yml` 中的 PostgreSQL 配置一致。

---

### 2. Redis 配置 (必需)

#### REDIS_URL

Redis 缓存和队列服务连接字符串。

**开发环境** (使用 Docker Compose):

```env
REDIS_URL="redis://:soulforge_redis_password@localhost:6379"
```

**格式说明**:

```
redis://:[密码]@[主机]:[端口]
```

**无密码配置**:

```env
REDIS_URL="redis://localhost:6379"
```

**生产环境示例**:

```env
REDIS_URL="redis://:strong_redis_password@redis.example.com:6379"
```

---

### 3. Pinecone 向量数据库 (Phase 2 需要)

#### PINECONE_API_KEY

Pinecone API 密钥，用于存储和检索生命体的记忆向量。

**获取方式**:

1. 访问 [Pinecone 官网](https://www.pinecone.io/)
2. 注册账号并登录
3. 在 Dashboard 中创建 API Key
4. 复制 API Key 到配置文件

```env
PINECONE_API_KEY="pcsk_xxxxx_xxxxxxxxxxxxxxxxxxxxxxxx"
```

#### PINECONE_ENVIRONMENT

Pinecone 环境名称 (通常是地区代码)。

```env
PINECONE_ENVIRONMENT="us-east-1-aws"
```

常见环境:

- `us-east-1-aws` (美国东部)
- `us-west-2-aws` (美国西部)
- `eu-west-1-aws` (欧洲西部)
- `asia-southeast-1-aws` (亚洲东南部)

#### PINECONE_INDEX_NAME

Pinecone 索引名称，用于存储记忆向量。

```env
PINECONE_INDEX_NAME="soulforge-memories"
```

> 💡 **提示**: Phase 0-1 阶段可以暂时不配置 Pinecone，使用占位符即可。

---

### 4. OpenAI API (Phase 2 需要)

#### OPENAI_API_KEY

OpenAI API 密钥，用于生成生命体的对话、日记等内容。

**获取方式**:

1. 访问 [OpenAI Platform](https://platform.openai.com/)
2. 注册账号并登录
3. 进入 API Keys 页面
4. 创建新的 API Key
5. 复制 API Key 到配置文件

```env
OPENAI_API_KEY="sk-proj-xxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
```

#### OPENAI_MODEL

使用的 OpenAI 模型名称。

```env
OPENAI_MODEL="gpt-4-turbo-preview"
```

**可选模型**:

- `gpt-4-turbo-preview` (推荐，性能最佳)
- `gpt-4` (标准 GPT-4)
- `gpt-3.5-turbo` (经济实惠)
- `gpt-3.5-turbo-16k` (长上下文)

> 💡 **提示**: Phase 0-1 阶段可以暂时不配置 OpenAI，使用占位符即可。

---

### 5. Stable Diffusion (可选)

#### SD_API_URL

Stable Diffusion API 地址，用于生成生命体的插画和场景图片。

**本地部署**:

```env
SD_API_URL="http://localhost:7860"
```

**云服务**:

```env
SD_API_URL="https://your-sd-api.example.com"
```

> 💡 **提示**: 这是可选功能，Phase 0-3 阶段可以不配置。

---

### 6. JWT 密钥 (必需)

#### JWT_SECRET

用于签名 JWT Token 的密钥，用于用户认证。

**开发环境**:

```env
JWT_SECRET="dev_secret_key_change_in_production"
```

**生产环境** (必须使用强密钥):

```bash
# 生成随机密钥 (Linux/Mac)
openssl rand -base64 32

# 或使用 Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

```env
JWT_SECRET="8xK9mP2nQ5rT7vW0yZ3aB6cD9fG2hJ5k"
```

> ⚠️ **安全警告**: 生产环境必须使用强随机密钥，不要使用示例密钥！

---

### 7. 应用配置

#### NODE_ENV

运行环境标识。

```env
NODE_ENV="development"
```

**可选值**:

- `development` - 开发环境
- `production` - 生产环境
- `test` - 测试环境

#### NUXT_PUBLIC_API_BASE

API 基础路径 (公开配置，客户端可访问)。

```env
NUXT_PUBLIC_API_BASE="/api"
```

---

### 8. 业务配置

#### TIME_ACCELERATION_RATIO

虚拟时间加速比 (现实时间 : 虚拟时间)。

```env
TIME_ACCELERATION_RATIO=7
```

**说明**:

- 值为 `7` 表示现实 1 天 = 虚拟 7 天
- 可以根据需要调整 (建议范围: 5-10)

#### MAX_INTERVENTIONS_PER_DAY

用户每天可以对生命体进行干预的最大次数。

```env
MAX_INTERVENTIONS_PER_DAY=3
```

**说明**:

- 限制用户干预频率，保持生命体的自主性
- 可以根据产品策略调整

---

## 🚀 不同阶段的配置需求

### Phase 0-1 (基础搭建 + 数据层)

**必需配置**:

```env
DATABASE_URL="postgresql://soulforge:soulforge_dev_password@localhost:5432/soulforge"
REDIS_URL="redis://:soulforge_redis_password@localhost:6379"
JWT_SECRET="dev_secret_key_change_in_production"
NODE_ENV="development"
```

**可选配置** (使用占位符):

```env
PINECONE_API_KEY="placeholder"
OPENAI_API_KEY="placeholder"
```

### Phase 2-3 (服务层 + 用户端)

**新增必需配置**:

```env
PINECONE_API_KEY="pcsk_xxxxx_xxxxxxxxxxxxxxxxxxxxxxxx"
PINECONE_ENVIRONMENT="us-east-1-aws"
PINECONE_INDEX_NAME="soulforge-memories"
OPENAI_API_KEY="sk-proj-xxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
OPENAI_MODEL="gpt-4-turbo-preview"
```

### Phase 4+ (完整功能)

**可选新增**:

```env
SD_API_URL="http://localhost:7860"
```

---

## 📝 完整配置示例

### 开发环境 (.env)

```env
# 数据库配置
DATABASE_URL="postgresql://soulforge:soulforge_dev_password@localhost:5432/soulforge"

# Redis 配置
REDIS_URL="redis://:soulforge_redis_password@localhost:6379"

# Pinecone 向量数据库 (Phase 2 再配置)
PINECONE_API_KEY="placeholder"
PINECONE_ENVIRONMENT="us-east-1-aws"
PINECONE_INDEX_NAME="soulforge-memories"

# OpenAI API (Phase 2 再配置)
OPENAI_API_KEY="placeholder"
OPENAI_MODEL="gpt-4-turbo-preview"

# Stable Diffusion (可选)
SD_API_URL="http://localhost:7860"

# JWT 密钥
JWT_SECRET="dev_secret_key_for_local_development_only"

# 应用配置
NODE_ENV="development"
NUXT_PUBLIC_API_BASE="/api"

# 虚拟时间加速比
TIME_ACCELERATION_RATIO=7

# 用户干预限制
MAX_INTERVENTIONS_PER_DAY=3
```

---

## ✅ 验证配置

### 1. 检查数据库连接

```bash
# 启动 Docker 服务
docker-compose up -d

# 测试 PostgreSQL 连接
docker exec -it soulforge-postgres psql -U soulforge -d soulforge -c "SELECT version();"

# 测试 Redis 连接
docker exec -it soulforge-redis redis-cli -a soulforge_redis_password ping
```

### 2. 生成 Prisma Client

```bash
pnpm db:generate
```

如果配置正确，应该看到:

```
✔ Generated Prisma Client
```

### 3. 推送数据库 Schema

```bash
pnpm db:push
```

如果配置正确，应该看到:

```
✔ Database synchronized with Prisma schema
```

---

## 🔒 安全最佳实践

### 1. 不要提交 .env 文件

`.env` 文件已经在 `.gitignore` 中，确保不会被提交到 Git。

```bash
# 检查 Git 状态
git status

# .env 不应该出现在列表中
```

### 2. 使用强密码

**开发环境**:

- 可以使用简单密码方便开发

**生产环境**:

- 数据库密码: 至少 16 位，包含大小写字母、数字、特殊字符
- Redis 密码: 至少 16 位
- JWT Secret: 至少 32 位随机字符串

### 3. 定期轮换密钥

生产环境建议:

- JWT Secret: 每 3-6 个月轮换一次
- API Keys: 每 6-12 个月轮换一次
- 数据库密码: 每年轮换一次

### 4. 使用环境变量管理工具

生产环境推荐使用:

- **Docker Secrets** (Docker Swarm)
- **Kubernetes Secrets** (K8s)
- **AWS Secrets Manager** (AWS)
- **HashiCorp Vault** (企业级)

---

## 🐛 常见问题

### Q1: 数据库连接失败

**错误信息**:

```
Error: P1001: Can't reach database server
```

**解决方案**:

1. 检查 Docker 服务是否启动: `docker-compose ps`
2. 检查端口是否被占用: `netstat -ano | findstr :5432`
3. 检查 DATABASE_URL 配置是否正确
4. 重启 Docker 服务: `docker-compose restart postgres`

### Q2: Redis 连接失败

**错误信息**:

```
Error: Redis connection failed
```

**解决方案**:

1. 检查 Redis 服务状态: `docker-compose ps redis`
2. 检查密码是否正确
3. 测试连接: `docker exec -it soulforge-redis redis-cli -a soulforge_redis_password ping`

### Q3: Prisma Client 生成失败

**错误信息**:

```
Error: Environment variable not found: DATABASE_URL
```

**解决方案**:

1. 确保 `.env` 文件存在于项目根目录
2. 检查 DATABASE_URL 是否正确配置
3. 重新运行: `pnpm db:generate`

---

## 📞 获取帮助

如果遇到配置问题:

1. 查看 Docker 日志: `docker-compose logs -f`
2. 查看应用日志: `pnpm dev` 的输出
3. 检查 Prisma Studio: `pnpm db:studio`

---

**文档更新时间**: 2026年2月16日
