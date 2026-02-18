# 注册 500 错误修复指南

## 🐛 问题

1. ✅ **已修复**: Nuxt Icon API 被认证中间件拦截
2. ⚠️ **待修复**: 注册 API 返回 500 错误

---

## ✅ 已修复：Icon API 401 错误

**问题**: `/_nuxt_icon/*` 路径被认证中间件拦截

**解决方案**: 已更新认证中间件，排除 `/api/_` 开头的内部 API

```typescript
// server/middleware/auth.ts
if (!path.startsWith('/api/') || path.startsWith('/api/_')) {
  return
}
```

---

## ⚠️ 注册 500 错误的可能原因

### 原因 1: 数据库未运行

**检查**:
```bash
docker-compose ps
```

**修复**:
```bash
# 启动数据库
docker-compose up -d postgres redis
```

---

### 原因 2: 数据库未迁移

**检查**:
```bash
cd apps/web
pnpm prisma migrate status
```

**修复**:
```bash
# 运行数据库迁移
pnpm prisma migrate dev

# 或者重置数据库（会删除所有数据）
pnpm prisma migrate reset
```

---

### 原因 3: Prisma Client 未生成

**修复**:
```bash
cd apps/web
pnpm prisma generate
```

---

### 原因 4: 数据库连接配置错误

**检查 .env 文件**:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/double_soulforge?schema=public"
```

**测试连接**:
```bash
pnpm prisma db pull
```

---

## 🔍 调试步骤

### 1. 查看服务器日志

在运行 `pnpm dev` 的终端中查看详细错误信息。

### 2. 检查数据库连接

```bash
cd apps/web
pnpm prisma studio
```

如果能打开 Prisma Studio，说明数据库连接正常。

### 3. 手动测试注册 API

```bash
curl -X POST http://localhost:3003/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "username": "testuser",
    "password": "password123"
  }'
```

---

## 🚀 完整修复流程

### 步骤 1: 停止开发服务器

按 `Ctrl+C` 停止当前运行的服务器。

### 步骤 2: 启动数据库

```bash
# 在项目根目录
docker-compose up -d postgres redis
```

### 步骤 3: 运行数据库迁移

```bash
cd apps/web
pnpm prisma migrate dev --name init
```

### 步骤 4: 生成 Prisma Client

```bash
pnpm prisma generate
```

### 步骤 5: 重启开发服务器

```bash
pnpm dev
```

### 步骤 6: 测试注册

访问 `http://localhost:3003/register` 并尝试注册。

---

## 📝 如果数据库不存在

### 创建数据库

```bash
# 连接到 PostgreSQL
docker exec -it postgres psql -U postgres

# 创建数据库
CREATE DATABASE double_soulforge;

# 退出
\q
```

### 运行迁移

```bash
cd apps/web
pnpm prisma migrate dev
```

---

## 🔧 临时解决方案：使用内存数据库

如果数据库配置有问题，可以临时使用 SQLite：

### 1. 修改 Prisma Schema

```prisma
// prisma/schema.prisma
datasource db {
  provider = "sqlite"
  url      = "file:./dev.db"
}
```

### 2. 更新 .env

```env
DATABASE_URL="file:./dev.db"
```

### 3. 运行迁移

```bash
pnpm prisma migrate dev
```

---

## ✅ 验证修复

### 1. 检查服务器日志

应该看到：
```
✓ Nuxt Nitro server built
✓ Database connected
✓ Redis connected
```

### 2. 测试注册

访问 `http://localhost:3003/register`，填写表单并提交。

### 3. 检查响应

- ✅ 成功：自动跳转到首页，Cookie 中有 token
- ❌ 失败：查看浏览器控制台和服务器日志的错误信息

---

## 🆘 如果还是不行

### 查看详细错误

在 `server/api/auth/register.post.ts` 中添加更详细的日志：

```typescript
} catch (error: any) {
  console.error('Register error:', error)
  console.error('Error stack:', error.stack)
  console.error('Error details:', JSON.stringify(error, null, 2))
  
  throw createError({
    statusCode: error.statusCode || 500,
    message: error.message || '注册失败'
  })
}
```

### 检查 User Repository

确保 `userRepository` 正常工作：

```typescript
// 在 register.post.ts 开头添加
console.log('User repository:', userRepository)
console.log('Database client:', prisma)
```

---

## 📋 检查清单

- [ ] Docker 容器正在运行
- [ ] PostgreSQL 数据库已创建
- [ ] Prisma 迁移已运行
- [ ] Prisma Client 已生成
- [ ] .env 文件配置正确
- [ ] 服务器已重启
- [ ] Icon API 401 错误已修复

---

## 💡 快速测试命令

```bash
# 一键修复（在项目根目录）
docker-compose up -d && \
cd apps/web && \
pnpm prisma generate && \
pnpm prisma migrate dev && \
pnpm dev
```

---

**下一步**: 运行上述命令后，重新测试注册功能。

