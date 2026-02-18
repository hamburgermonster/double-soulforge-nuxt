import { verifyToken, extractToken, type JWTPayload } from '../utils/jwt'

// 扩展 H3Event 类型以包含用户信息
declare module 'h3' {
  interface H3EventContext {
    user?: JWTPayload
  }
}

// 认证中间件
export default defineEventHandler(async event => {
  const path = event.path
  
  // 只对 API 路由进行认证检查（排除 Nuxt 内部 API）
  if (!path.startsWith('/api/') || path.startsWith('/api/_')) {
    return
  }

  // 跳过不需要认证的 API 路由
  const publicPaths = [
    '/api/auth/login',
    '/api/auth/register',
    '/api/auth/refresh',
    '/api/health'
  ]

  // 检查是否为公开路径
  if (publicPaths.some(p => path.startsWith(p))) {
    return
  }

  // 提取 Token
  const token = extractToken(event)

  if (!token) {
    throw createError({
      statusCode: 401,
      message: '未提供认证令牌'
    })
  }

  try {
    // 验证 Token
    const payload = verifyToken(token)
    
    // 将用户信息附加到事件上下文
    event.context.user = payload
  }
  catch {
    throw createError({
      statusCode: 401,
      message: '认证令牌无效或已过期'
    })
  }
})

