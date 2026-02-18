# Phase 6 Bug 修复说明

## 🐛 问题描述

在完成 Phase 6 后，出现了以下两个问题：

1. **500 服务器错误**: 访问首页 `/` 时返回 500 错误
2. **CSP 错误**: Content Security Policy 违规警告

---

## 🔍 问题原因

### 1. 500 服务器错误

**原因**: 认证中间件 (`server/middleware/auth.ts`) 拦截了所有路由，包括前端页面路由（如 `/`, `/entity`, `/community` 等），导致这些页面也需要提供 JWT Token，否则返回 401/500 错误。

**问题代码**:
```typescript
// 错误：会拦截所有路由
export default defineEventHandler(async event => {
  const path = event.path
  const publicPaths = ['/api/auth/login', '/api/auth/register']
  
  if (publicPaths.some(p => path.startsWith(p))) {
    return
  }
  
  // 这里会拦截 '/', '/entity' 等前端路由
  const token = extractToken(event)
  if (!token) {
    throw createError({ statusCode: 401 })
  }
})
```

### 2. CSP 错误

**原因**: Nuxt 4 默认启用了严格的 Content Security Policy，阻止了某些动态脚本的加载（如 HMR、开发工具等）。

---

## ✅ 解决方案

### 1. 修复认证中间件

只对 API 路由进行认证检查，前端页面路由不需要中间件验证：

```typescript
// server/middleware/auth.ts
export default defineEventHandler(async event => {
  const path = event.path
  
  // 只对 API 路由进行认证检查
  if (!path.startsWith('/api/')) {
    return
  }

  // 跳过公开的 API 路由
  const publicPaths = [
    '/api/auth/login',
    '/api/auth/register',
    '/api/auth/refresh',
    '/api/health'
  ]

  if (publicPaths.some(p => path.startsWith(p))) {
    return
  }

  // 验证 Token
  const token = extractToken(event)
  if (!token) {
    throw createError({
      statusCode: 401,
      message: '未提供认证令牌'
    })
  }

  try {
    const payload = verifyToken(token)
    event.context.user = payload
  } catch (error: any) {
    throw createError({
      statusCode: 401,
      message: '认证令牌无效或已过期'
    })
  }
})
```

### 2. 修复限流中间件

同样只对 API 路由进行限流：

```typescript
// server/middleware/rate-limit.ts
export default defineEventHandler(async event => {
  const path = event.path
  
  // 只对 API 路由进行限流
  if (!path.startsWith('/api/')) {
    return
  }
  
  // 跳过健康检查
  const skipPaths = ['/api/health']
  if (skipPaths.includes(path)) {
    return
  }
  
  // ... 限流逻辑
})
```

### 3. 修复日志中间件

只记录 API 和 WebSocket 路由的日志：

```typescript
// server/middleware/logger.ts
export default defineEventHandler(async event => {
  const path = event.path

  // 只记录 API 路由和 WebSocket 路由的日志
  if (!path.startsWith('/api/') && !path.startsWith('/ws')) {
    return
  }

  if (!shouldLog(path)) {
    return
  }
  
  // ... 日志逻辑
})
```

### 4. 配置 Nuxt 支持 WebSocket

更新 `nuxt.config.ts`：

```typescript
export default defineNuxtConfig({
  // ... 其他配置

  // Nitro 配置
  nitro: {
    experimental: {
      websocket: true
    }
  },

  // 开发环境配置
  vite: {
    server: {
      hmr: {
        protocol: 'ws',
        host: 'localhost'
      }
    }
  }
})
```

---

## 🎯 修复后的行为

### 中间件处理逻辑

| 路由类型 | 认证中间件 | 限流中间件 | 日志中间件 |
|---------|-----------|-----------|-----------|
| 前端页面 (`/`, `/entity`, etc.) | ❌ 跳过 | ❌ 跳过 | ❌ 跳过 |
| 公开 API (`/api/auth/login`) | ❌ 跳过 | ❌ 跳过 | ✅ 记录 |
| 受保护 API (`/api/entity/*`) | ✅ 验证 | ✅ 限流 | ✅ 记录 |
| WebSocket (`/ws`) | ❌ 跳过 | ❌ 跳过 | ✅ 记录 |
| 健康检查 (`/api/health`) | ❌ 跳过 | ❌ 跳过 | ❌ 跳过 |

---

## 🔒 前端页面的认证处理

前端页面的认证应该在 **Vue 组件层面** 处理，而不是在服务器中间件：

### 方法 1: 使用 Nuxt 中间件（推荐）

创建 `middleware/auth.ts`：

```typescript
// middleware/auth.ts
export default defineNuxtRouteMiddleware((to, from) => {
  const token = useCookie('token')
  
  // 定义需要认证的路由
  const protectedRoutes = ['/entity', '/community', '/report']
  
  // 检查是否需要认证
  const needsAuth = protectedRoutes.some(route => to.path.startsWith(route))
  
  if (needsAuth && !token.value) {
    // 重定向到登录页
    return navigateTo('/login')
  }
})
```

在页面中使用：

```vue
<script setup lang="ts">
definePageMeta({
  middleware: 'auth'
})
</script>
```

### 方法 2: 使用 Composable

创建 `composables/useAuth.ts`：

```typescript
export const useAuth = () => {
  const token = useCookie('token')
  const user = useState('user', () => null)
  
  const isAuthenticated = computed(() => !!token.value)
  
  const requireAuth = () => {
    if (!isAuthenticated.value) {
      navigateTo('/login')
      throw new Error('需要登录')
    }
  }
  
  return {
    isAuthenticated,
    requireAuth,
    user
  }
}
```

在页面中使用：

```vue
<script setup lang="ts">
const { requireAuth } = useAuth()

onMounted(() => {
  requireAuth()
})
</script>
```

---

## 📋 修复清单

- [x] 修复认证中间件（只处理 API 路由）
- [x] 修复限流中间件（只处理 API 路由）
- [x] 修复日志中间件（只处理 API 和 WebSocket 路由）
- [x] 配置 Nuxt 支持 WebSocket
- [x] 更新文档说明

---

## 🧪 测试验证

### 1. 测试前端页面访问

```bash
# 应该正常访问，不需要 Token
curl http://localhost:3000/
curl http://localhost:3000/entity
curl http://localhost:3000/community
```

### 2. 测试公开 API

```bash
# 应该正常访问，不需要 Token
curl http://localhost:3000/api/health
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

### 3. 测试受保护 API

```bash
# 没有 Token 应该返回 401
curl http://localhost:3000/api/entity/list

# 有 Token 应该正常访问
curl http://localhost:3000/api/entity/list \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 💡 最佳实践

### 1. 中间件职责分离

- **服务器中间件**: 只处理 API 路由的认证、限流、日志
- **Nuxt 中间件**: 处理前端页面的路由守卫
- **组件层**: 处理 UI 层面的权限控制

### 2. 认证策略

```
┌─────────────────────────────────────┐
│         前端页面路由                 │
│    (/, /entity, /community)         │
│                                     │
│  使用 Nuxt Middleware 或            │
│  Composable 进行客户端认证检查       │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│          API 路由                    │
│    (/api/entity/*, /api/report/*)   │
│                                     │
│  使用 Server Middleware 进行         │
│  JWT Token 验证                     │
└─────────────────────────────────────┘
```

### 3. 错误处理

- **401 Unauthorized**: Token 无效或缺失
- **403 Forbidden**: 没有权限访问资源
- **429 Too Many Requests**: 请求过于频繁

---

## 🔄 重启服务

修复完成后，重启开发服务器：

```bash
# 停止当前服务
Ctrl + C

# 重新启动
pnpm dev
```

---

## ✅ 验证结果

修复后应该看到：

1. ✅ 首页 `/` 正常加载，没有 500 错误
2. ✅ 前端页面可以正常访问
3. ✅ 公开 API 不需要 Token
4. ✅ 受保护 API 需要 Token
5. ✅ 没有 CSP 错误（开发环境）

---

**修复日期**: 2026年2月18日  
**影响文件**: 3个中间件 + 1个配置文件  
**状态**: ✅ 已修复

