# Phase 6 安装和使用指南

## 📦 安装依赖

在完成 Phase 6 后，需要安装新增的依赖包：

```bash
# 进入 web 应用目录
cd apps/web

# 安装依赖
pnpm install
```

新增的依赖包：
- `jsonwebtoken` - JWT Token 生成和验证
- `bcrypt` - 密码加密
- `ioredis` - Redis 客户端（限流使用）
- `zod` - 数据验证（已在 shared-types 中使用）

---

## 🔧 环境配置

在 `.env` 文件中添加以下配置：

```env
# JWT 配置
JWT_SECRET=your-secret-key-change-in-production-please-use-a-long-random-string
JWT_EXPIRES_IN=7d

# 干预限制
MAX_INTERVENTIONS_PER_DAY=3

# Redis 配置（如果还没有）
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0

# Node 环境
NODE_ENV=development
```

**重要**: 在生产环境中，请务必修改 `JWT_SECRET` 为一个强随机字符串！

---

## 🚀 启动服务

```bash
# 确保 Redis 正在运行
docker-compose up -d redis

# 启动开发服务器
pnpm dev
```

---

## 🧪 测试 API

### 1. 健康检查

```bash
curl http://localhost:3000/api/health
```

### 2. 用户注册

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "username": "testuser",
    "password": "password123"
  }'
```

### 3. 用户登录

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

保存返回的 `token`，用于后续请求。

### 4. 获取用户信息

```bash
curl http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 5. 创建生命体

```bash
curl -X POST http://localhost:3000/api/entity/create \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "小明",
    "prototype": "explorer",
    "personality": {
      "openness": 80,
      "conscientiousness": 60,
      "extraversion": 70,
      "agreeableness": 75,
      "neuroticism": 40
    },
    "goals": ["探索世界", "结交朋友"],
    "initialMemories": ["我喜欢冒险"]
  }'
```

---

## 🔌 测试 WebSocket

### 使用浏览器控制台

```javascript
// 连接 WebSocket（替换 YOUR_TOKEN_HERE）
const ws = new WebSocket('ws://localhost:3000/ws?token=YOUR_TOKEN_HERE')

// 监听连接成功
ws.onopen = () => {
  console.log('WebSocket 连接成功')
  
  // 订阅生命体事件（替换 ENTITY_ID）
  ws.send(JSON.stringify({
    type: 'subscribe',
    entityId: 'ENTITY_ID'
  }))
}

// 监听消息
ws.onmessage = (event) => {
  const message = JSON.parse(event.data)
  console.log('收到消息:', message)
}

// 发送心跳
setInterval(() => {
  ws.send(JSON.stringify({ type: 'ping' }))
}, 15000)
```

### 使用 Node.js

```javascript
import WebSocket from 'ws'

const ws = new WebSocket('ws://localhost:3000/ws?token=YOUR_TOKEN_HERE')

ws.on('open', () => {
  console.log('WebSocket 连接成功')
  
  // 订阅生命体事件
  ws.send(JSON.stringify({
    type: 'subscribe',
    entityId: 'ENTITY_ID'
  }))
})

ws.on('message', (data) => {
  const message = JSON.parse(data.toString())
  console.log('收到消息:', message)
})
```

---

## 📊 监控和调试

### 查看日志

服务器会自动记录所有 API 请求和响应：

```
[2026-02-18T00:00:00.000Z] [INFO] [req_xxx] POST /api/auth/login - 200 - 45ms - IP: 127.0.0.1
```

### 查看限流状态

限流信息会在响应头中返回：

```
X-RateLimit-Limit: 60
X-RateLimit-Remaining: 59
X-RateLimit-Reset: 2026-02-18T00:01:00.000Z
```

### Redis 监控

```bash
# 连接到 Redis
docker exec -it redis redis-cli

# 查看限流键
KEYS ratelimit:*

# 查看某个用户的限流状态
ZRANGE ratelimit:user_id 0 -1 WITHSCORES
```

---

## 🔒 安全注意事项

### 生产环境配置

1. **修改 JWT_SECRET**
   ```env
   JWT_SECRET=$(openssl rand -base64 64)
   ```

2. **启用 HTTPS**
   - 使用 Nginx 或 Caddy 作为反向代理
   - 配置 SSL 证书

3. **配置 CORS**
   ```typescript
   // nuxt.config.ts
   export default defineNuxtConfig({
     nitro: {
       routeRules: {
         '/api/**': {
           cors: true,
           headers: {
             'Access-Control-Allow-Origin': 'https://your-domain.com',
             'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE',
             'Access-Control-Allow-Headers': 'Content-Type,Authorization'
           }
         }
       }
     }
   })
   ```

4. **限制请求大小**
   ```typescript
   // nuxt.config.ts
   export default defineNuxtConfig({
     nitro: {
       experimental: {
         bodySizeLimit: 1024 * 1024 // 1MB
       }
     }
   })
   ```

---

## 🐛 常见问题

### 1. JWT Token 无效

**问题**: 返回 401 错误，提示 "认证令牌无效或已过期"

**解决方案**:
- 检查 Token 是否正确传递
- 检查 Token 是否过期（默认 7 天）
- 使用 `/api/auth/refresh` 刷新 Token

### 2. 请求被限流

**问题**: 返回 429 错误，提示 "请求过于频繁"

**解决方案**:
- 等待限流窗口重置（查看 `X-RateLimit-Reset` 响应头）
- 减少请求频率
- 如需调整限流配置，修改 `server/middleware/rate-limit.ts`

### 3. WebSocket 连接失败

**问题**: WebSocket 无法连接

**解决方案**:
- 检查 Token 是否有效
- 确认服务器支持 WebSocket 升级
- 检查防火墙和代理配置

### 4. Redis 连接失败

**问题**: 限流功能不工作，日志显示 Redis 连接错误

**解决方案**:
- 确认 Redis 服务正在运行：`docker-compose ps`
- 检查 Redis 配置：`REDIS_HOST`, `REDIS_PORT`
- 测试 Redis 连接：`docker exec -it redis redis-cli ping`

---

## 📈 性能优化建议

### 1. 启用响应缓存

```typescript
// server/api/entity/list.get.ts
export default defineCachedEventHandler(async (event) => {
  // ... 你的代码
}, {
  maxAge: 60, // 缓存 60 秒
  getKey: (event) => {
    const query = getQuery(event)
    return `entity:list:${query.page}:${query.limit}`
  }
})
```

### 2. 数据库查询优化

- 添加适当的索引
- 使用 `select` 只查询需要的字段
- 使用 `include` 预加载关联数据

### 3. WebSocket 优化

- 限制每个用户的订阅数量
- 实现消息批量发送
- 添加消息压缩

---

## 📚 下一步

Phase 6 完成后，你可以：

1. **集成前端**: 在 Vue 组件中调用 API
2. **添加测试**: 编写单元测试和集成测试
3. **部署上线**: 使用 Docker 和 Coolify 部署
4. **开发 Phase 7**: 开始管理端开发

---

## 🔗 相关文档

- [API 文档](./api-documentation.md)
- [Phase 6 完成报告](./phase-6-completion-report.md)
- [开发计划](./development-plan.md)

---

**文档更新日期**: 2026年2月18日

