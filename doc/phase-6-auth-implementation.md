# Phase 6 Bug 修复和前端认证实现

## 🐛 问题修复

### 已修复的问题

1. ✅ **500 服务器错误** - 认证中间件拦截了前端页面路由
2. ✅ **CSP 错误** - Content Security Policy 配置问题
3. ✅ **中间件范围过大** - 限流和日志中间件也影响了前端路由

### 修复的文件

- `server/middleware/auth.ts` - 只处理 API 路由
- `server/middleware/rate-limit.ts` - 只处理 API 路由
- `server/middleware/logger.ts` - 只处理 API 和 WebSocket 路由
- `nuxt.config.ts` - 添加 WebSocket 支持

---

## 🔐 前端认证实现

### 新增文件

1. **`composables/useAuth.ts`** - 认证相关的 Composable
   - `login()` - 用户登录
   - `register()` - 用户注册
   - `logout()` - 用户登出
   - `fetchUser()` - 获取用户信息
   - `refreshToken()` - 刷新 Token
   - `requireAuth()` - 要求认证

2. **`middleware/auth.ts`** - 前端路由守卫
   - 保护需要认证的路由
   - 自动重定向到登录页

3. **`pages/login.vue`** - 登录页面
   - 邮箱密码登录
   - 记住我功能
   - 错误提示

4. **`pages/register.vue`** - 注册页面
   - 用户名、邮箱、密码注册
   - 密码确认
   - 服务条款同意

---

## 📋 使用说明

### 1. 在页面中使用认证

#### 方法 A: 使用全局中间件（自动）

中间件会自动保护以下路由：
- `/entity/*`
- `/community/*`
- `/report/*`
- `/intervention/*`

无需额外配置，访问这些路由时会自动检查认证状态。

#### 方法 B: 在特定页面使用

```vue
<script setup lang="ts">
const { requireAuth, user } = useAuth()

// 在组件挂载时检查认证
onMounted(() => {
  requireAuth()
})

// 或者在需要时检查
const doSomething = () => {
  requireAuth()
  // 执行需要认证的操作
}
</script>
```

#### 方法 C: 使用页面元数据

```vue
<script setup lang="ts">
definePageMeta({
  middleware: 'auth' // 使用认证中间件
})
</script>
```

---

### 2. 使用认证功能

#### 登录

```vue
<script setup lang="ts">
const { login } = useAuth()

const handleLogin = async () => {
  try {
    const user = await login('user@example.com', 'password123')
    console.log('登录成功:', user)
    // 自动跳转
  } catch (error) {
    console.error('登录失败:', error)
  }
}
</script>
```

#### 注册

```vue
<script setup lang="ts">
const { register } = useAuth()

const handleRegister = async () => {
  try {
    const user = await register('user@example.com', 'username', 'password123')
    console.log('注册成功:', user)
    // 自动跳转
  } catch (error) {
    console.error('注册失败:', error)
  }
}
</script>
```

#### 登出

```vue
<script setup lang="ts">
const { logout } = useAuth()

const handleLogout = async () => {
  await logout()
  // 自动跳转到登录页
}
</script>
```

#### 获取当前用户

```vue
<script setup lang="ts">
const { user, fetchUser, isAuthenticated } = useAuth()

onMounted(async () => {
  if (isAuthenticated.value && !user.value) {
    await fetchUser()
  }
})
</script>

<template>
  <div v-if="user">
    欢迎, {{ user.username }}!
  </div>
</template>
```

---

### 3. 在 API 调用中使用 Token

#### 自动方式（推荐）

Token 会自动从 Cookie 中读取：

```typescript
// Token 自动从 Cookie 发送
const { data } = await $fetch('/api/entity/list')
```

#### 手动方式

```typescript
const { token } = useAuth()

const { data } = await $fetch('/api/entity/list', {
  headers: {
    Authorization: `Bearer ${token.value}`
  }
})
```

---

## 🎯 路由保护策略

### 公开路由（无需认证）

- `/` - 首页
- `/login` - 登录页
- `/register` - 注册页
- `/about` - 关于页面

### 受保护路由（需要认证）

- `/entity/*` - 生命体相关页面
- `/community/*` - 社区相关页面
- `/report/*` - 报告相关页面
- `/intervention/*` - 干预相关页面

### API 路由

- `/api/auth/*` - 认证相关（部分公开）
- `/api/entity/*` - 生命体 API（需要认证）
- `/api/community/*` - 社区 API（需要认证）
- `/api/report/*` - 报告 API（需要认证）
- `/api/intervention/*` - 干预 API（需要认证）

---

## 🔄 认证流程

```
┌─────────────────────────────────────────────┐
│  1. 用户访问受保护的页面                      │
│     例如: /entity/list                       │
└──────────────────┬──────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────┐
│  2. 前端中间件检查 Token                     │
│     middleware/auth.ts                      │
└──────────────────┬──────────────────────────┘
                   │
        ┌──────────┴──────────┐
        │                     │
        ▼                     ▼
┌──────────────┐      ┌──────────────┐
│  有 Token    │      │  无 Token    │
└──────┬───────┘      └──────┬───────┘
       │                     │
       ▼                     ▼
┌──────────────┐      ┌──────────────┐
│  允许访问    │      │  重定向到    │
│  页面        │      │  /login      │
└──────────────┘      └──────────────┘
```

---

## 🧪 测试步骤

### 1. 测试前端页面访问

```bash
# 访问首页（应该正常）
http://localhost:3000/

# 访问登录页（应该正常）
http://localhost:3000/login

# 访问受保护页面（应该重定向到登录页）
http://localhost:3000/entity
```

### 2. 测试登录流程

1. 访问 `http://localhost:3000/register`
2. 注册新用户
3. 自动跳转到首页
4. 访问 `/entity` 等受保护页面（应该正常）

### 3. 测试登出流程

1. 点击登出按钮
2. 自动跳转到登录页
3. 访问 `/entity` 等受保护页面（应该重定向到登录页）

---

## 📝 注意事项

### 1. Token 存储

Token 存储在 HttpOnly Cookie 中，更安全：
- ✅ 防止 XSS 攻击
- ✅ 自动发送到服务器
- ✅ 支持 SSR

### 2. Token 刷新

Token 默认有效期 7 天，可以通过 `refreshToken()` 刷新：

```typescript
const { refreshToken } = useAuth()

// 在 Token 即将过期时刷新
setInterval(async () => {
  try {
    await refreshToken()
  } catch (error) {
    // Token 刷新失败，需要重新登录
  }
}, 6 * 24 * 60 * 60 * 1000) // 6天
```

### 3. 用户信息缓存

用户信息存储在 `useState` 中，页面刷新后会丢失，需要重新获取：

```typescript
const { user, fetchUser } = useAuth()

onMounted(async () => {
  if (!user.value) {
    await fetchUser()
  }
})
```

---

## 🎨 UI 组件示例

### 导航栏中的用户菜单

```vue
<template>
  <div class="flex items-center gap-4">
    <template v-if="isAuthenticated">
      <span>{{ user?.username }}</span>
      <UButton @click="handleLogout">登出</UButton>
    </template>
    <template v-else>
      <UButton to="/login">登录</UButton>
      <UButton to="/register" variant="outline">注册</UButton>
    </template>
  </div>
</template>

<script setup lang="ts">
const { isAuthenticated, user, logout } = useAuth()

const handleLogout = async () => {
  await logout()
}
</script>
```

---

## ✅ 完成清单

- [x] 修复服务器中间件（只处理 API 路由）
- [x] 创建前端认证 Composable
- [x] 创建前端路由守卫中间件
- [x] 创建登录页面
- [x] 创建注册页面
- [x] 配置 WebSocket 支持
- [x] 编写使用文档

---

## 🚀 下一步

1. **重启开发服务器**
   ```bash
   pnpm dev
   ```

2. **测试登录注册流程**
   - 访问 `/register` 注册新用户
   - 访问 `/login` 登录
   - 访问受保护的页面

3. **集成到现有页面**
   - 在导航栏添加登录/登出按钮
   - 在需要认证的页面添加保护

---

**修复日期**: 2026年2月18日  
**新增文件**: 4个  
**修改文件**: 4个  
**状态**: ✅ 已完成

