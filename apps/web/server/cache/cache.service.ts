import redis from './client'

/**
 * 缓存服务
 * 提供统一的缓存操作接口
 */
export class CacheService {
  private prefix: string

  constructor(prefix: string = 'soulforge') {
    this.prefix = prefix
  }

  /**
   * 生成缓存键
   */
  private getKey(key: string): string {
    return `${this.prefix}:${key}`
  }

  /**
   * 设置缓存
   */
  async set(key: string, value: any, ttl?: number): Promise<void> {
    const cacheKey = this.getKey(key)
    const serialized = JSON.stringify(value)

    if (ttl) {
      await redis.setEx(cacheKey, ttl, serialized)
    } else {
      await redis.set(cacheKey, serialized)
    }
  }

  /**
   * 获取缓存
   */
  async get<T = any>(key: string): Promise<T | null> {
    const cacheKey = this.getKey(key)
    const value = await redis.get(cacheKey)

    if (!value) return null

    try {
      return JSON.parse(value) as T
    } catch (error) {
      console.error('Cache parse error:', error)
      return null
    }
  }

  /**
   * 删除缓存
   */
  async delete(key: string): Promise<void> {
    const cacheKey = this.getKey(key)
    await redis.del(cacheKey)
  }

  /**
   * 批量删除缓存（支持通配符）
   */
  async deletePattern(pattern: string): Promise<number> {
    const cachePattern = this.getKey(pattern)
    const keys = await redis.keys(cachePattern)

    if (keys.length === 0) return 0

    await redis.del(keys)
    return keys.length
  }

  /**
   * 检查缓存是否存在
   */
  async exists(key: string): Promise<boolean> {
    const cacheKey = this.getKey(key)
    const result = await redis.exists(cacheKey)
    return result === 1
  }

  /**
   * 设置缓存过期时间
   */
  async expire(key: string, ttl: number): Promise<void> {
    const cacheKey = this.getKey(key)
    await redis.expire(cacheKey, ttl)
  }

  /**
   * 获取缓存剩余时间
   */
  async ttl(key: string): Promise<number> {
    const cacheKey = this.getKey(key)
    return await redis.ttl(cacheKey)
  }

  /**
   * 增加数值
   */
  async increment(key: string, amount: number = 1): Promise<number> {
    const cacheKey = this.getKey(key)
    return await redis.incrBy(cacheKey, amount)
  }

  /**
   * 减少数值
   */
  async decrement(key: string, amount: number = 1): Promise<number> {
    const cacheKey = this.getKey(key)
    return await redis.decrBy(cacheKey, amount)
  }

  /**
   * 获取或设置缓存（缓存穿透保护）
   */
  async getOrSet<T = any>(key: string, factory: () => Promise<T>, ttl?: number): Promise<T> {
    // 先尝试从缓存获取
    const cached = await this.get<T>(key)
    if (cached !== null) return cached

    // 缓存不存在，执行工厂函数
    const value = await factory()

    // 存入缓存
    await this.set(key, value, ttl)

    return value
  }

  /**
   * 批量获取缓存
   */
  async mget<T = any>(keys: string[]): Promise<(T | null)[]> {
    const cacheKeys = keys.map(k => this.getKey(k))
    const values = await redis.mGet(cacheKeys)

    return values.map(v => {
      if (!v) return null
      try {
        return JSON.parse(v) as T
      } catch {
        return null
      }
    })
  }

  /**
   * 批量设置缓存
   */
  async mset(entries: Record<string, any>, ttl?: number): Promise<void> {
    const pipeline = redis.multi()

    for (const [key, value] of Object.entries(entries)) {
      const cacheKey = this.getKey(key)
      const serialized = JSON.stringify(value)

      if (ttl) {
        pipeline.setEx(cacheKey, ttl, serialized)
      } else {
        pipeline.set(cacheKey, serialized)
      }
    }

    await pipeline.exec()
  }

  /**
   * 清空所有缓存
   */
  async flush(): Promise<void> {
    const pattern = this.getKey('*')
    await this.deletePattern(pattern)
  }

  /**
   * 获取缓存统计信息
   */
  async getStats(): Promise<{
    keys: number
    memory: string
  }> {
    const pattern = this.getKey('*')
    const keys = await redis.keys(pattern)
    const info = await redis.info('memory')

    const memoryMatch = info.match(/used_memory_human:(.+)/)
    const memory = memoryMatch ? memoryMatch[1].trim() : 'unknown'

    return {
      keys: keys.length,
      memory
    }
  }
}

// 导出默认实例
export const cacheService = new CacheService()

// 导出特定用途的缓存服务
export const entityCache = new CacheService('entity')
export const userCache = new CacheService('user')
export const apiCache = new CacheService('api')
