import { createClient } from 'redis'

// Redis Client 单例
const globalForRedis = globalThis as unknown as {
  redis: ReturnType<typeof createClient> | undefined
}

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379'

export const redis =
  globalForRedis.redis ??
  createClient({
    url: redisUrl,
    socket: {
      reconnectStrategy: retries => {
        if (retries > 10) {
          console.error('Redis: Too many reconnection attempts')
          return new Error('Too many reconnection attempts')
        }
        return Math.min(retries * 100, 3000)
      }
    }
  })

// 连接 Redis
if (!globalForRedis.redis) {
  redis.connect().catch(err => {
    console.error('Redis connection error:', err)
  })

  redis.on('error', err => {
    console.error('Redis error:', err)
  })

  redis.on('connect', () => {
    console.log('Redis connected successfully')
  })

  redis.on('reconnecting', () => {
    console.log('Redis reconnecting...')
  })
}

if (process.env.NODE_ENV !== 'production') {
  globalForRedis.redis = redis
}

// 优雅关闭
process.on('beforeExit', async () => {
  await redis.quit()
})

export default redis
