import process from 'node:process'
import { Redis } from 'ioredis'

// 限流配置
interface RateLimitConfig {
  windowMs: number // 时间窗口（毫秒）
  maxRequests: number // 最大请求数
  message?: string // 超限提示消息
}

// 默认限流配置
const DEFAULT_CONFIG: RateLimitConfig = {
  windowMs: 60 * 1000, // 1分钟
  maxRequests: 60, // 60次请求
  message: '请求过于频繁，请稍后再试'
}

// 不同路由的限流配置
const ROUTE_CONFIGS: Record<string, RateLimitConfig> = {
  '/api/entity/create': {
    windowMs: 60 * 1000,
    maxRequests: 5,
    message: '创建生命体过于频繁，请稍后再试'
  },
  '/api/intervention/create': {
    windowMs: 60 * 1000,
    maxRequests: 10,
    message: '干预操作过于频繁，请稍后再试'
  },
  '/api/report': {
    windowMs: 60 * 1000,
    maxRequests: 20,
    message: '报告生成请求过于频繁，请稍后再试'
  }
}

// Redis 客户端（复用现有的）
let redisClient: Redis | null = null

function getRedisClient(): Redis {
  if (!redisClient) {
    redisClient = new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379'),
      password: process.env.REDIS_PASSWORD,
      db: parseInt(process.env.REDIS_DB || '0')
    })
  }
  return redisClient
}

// 限流检查函数
export async function checkRateLimit(
  identifier: string,
  config: RateLimitConfig = DEFAULT_CONFIG
): Promise<{ allowed: boolean; remaining: number; resetAt: Date }> {
  const redis = getRedisClient()
  const key = `ratelimit:${identifier}`
  const now = Date.now()
  const windowStart = now - config.windowMs

  try {
    // 使用 Redis 的 ZSET 存储请求时间戳
    const multi = redis.multi()
    
    // 移除过期的请求记录
    multi.zremrangebyscore(key, 0, windowStart)
    
    // 获取当前窗口内的请求数
    multi.zcard(key)
    
    // 添加当前请求
    multi.zadd(key, now, `${now}`)
    
    // 设置过期时间
    multi.expire(key, Math.ceil(config.windowMs / 1000))
    
    const results = await multi.exec()
    
    if (!results) {
      throw new Error('Redis transaction failed')
    }
    
    const currentCount = results[1][1] as number
    const allowed = currentCount < config.maxRequests
    const remaining = Math.max(0, config.maxRequests - currentCount - 1)
    const resetAt = new Date(now + config.windowMs)
    
    return { allowed, remaining, resetAt }
  } catch (error) {
    console.error('Rate limit check error:', error)
    // 如果 Redis 出错，允许请求通过
    return {
      allowed: true,
      remaining: config.maxRequests,
      resetAt: new Date(now + config.windowMs)
    }
  }
}

// 获取路由的限流配置
function getConfigForRoute(path: string): RateLimitConfig {
  // 精确匹配
  if (ROUTE_CONFIGS[path]) {
    return ROUTE_CONFIGS[path]
  }
  
  // 前缀匹配
  for (const [routePrefix, config] of Object.entries(ROUTE_CONFIGS)) {
    if (path.startsWith(routePrefix)) {
      return config
    }
  }
  
  return DEFAULT_CONFIG
}

// 限流中间件
export default defineEventHandler(async event => {
  const path = event.path
  
  // 只对 API 路由进行限流
  if (!path.startsWith('/api/')) {
    return
  }
  
  // 跳过健康检查等路由（这些路由可能被监控工具频繁调用）
  const skipPaths = ['/api/health']
  if (skipPaths.includes(path)) {
    return
  }
  
  // 获取用户标识（优先使用用户 ID，否则使用 IP）
  const user = event.context.user
  const ip = getRequestIP(event, { xForwardedFor: true })
  const identifier = user?.userId || ip || 'anonymous'
  
  // 获取限流配置
  const config = getConfigForRoute(path)
  
  // 检查限流
  const { allowed, remaining, resetAt } = await checkRateLimit(identifier, config)
  
  // 设置响应头
  setHeader(event, 'X-RateLimit-Limit', config.maxRequests.toString())
  setHeader(event, 'X-RateLimit-Remaining', remaining.toString())
  setHeader(event, 'X-RateLimit-Reset', resetAt.toISOString())
  
  if (!allowed) {
    throw createError({
      statusCode: 429,
      message: config.message || DEFAULT_CONFIG.message
    })
  }
})

