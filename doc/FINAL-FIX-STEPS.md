# 🎯 最终修复步骤

## ✅ 已完成

1. ✅ 添加了 `role` 字段到 User 模型
2. ✅ 数据库 Schema 已更新
3. ✅ Icon API 401 已修复

## ⚠️ 需要你执行

### 步骤 1: 停止开发服务器

在运行 `pnpm dev` 的终端按 **Ctrl+C**

### 步骤 2: 生成 Prisma Client

```bash
cd d:/project/personal/double/double-soulforge/double-soulforge-nuxt
pnpm prisma generate
```

### 步骤 3: 重启开发服务器

```bash
cd apps/web
pnpm dev
```

### 步骤 4: 测试注册

访问 `http://localhost:3003/register` 并注册：
- 用户名: `testuser`
- 邮箱: `test@example.com`
- 密码: `password123`

---

## 🎉 预期结果

注册成功后：
- ✅ 自动跳转到首页
- ✅ Cookie 中有 token
- ✅ 可以访问受保护的页面
- ✅ 没有任何错误

---

## 📝 修改内容

### Prisma Schema 更新

```prisma
model User {
  id            String         @id @default(cuid())
  email         String         @unique
  username      String         @unique
  passwordHash  String
  role          String         @default("user") // ← 新增
  avatar        String?
  createdAt     DateTime       @default(now())
  updatedAt     DateTime       @updatedAt
  
  entities      Entity[]
  interventions Intervention[]
  
  @@map("users")
}
```

---

## 🔍 如果还有问题

### 检查数据库

```bash
# 连接到数据库
docker exec -it soulforge-postgres psql -U postgres -d soulforge

# 查看 users 表结构
\d users

# 应该能看到 role 字段
# 退出
\q
```

### 查看服务器日志

重启后查看是否有错误信息。

---

**现在请执行上述 4 个步骤！**

1. 停止服务器 (Ctrl+C)
2. 生成 Prisma Client
3. 重启服务器
4. 测试注册

一切应该都能正常工作了！🎊

