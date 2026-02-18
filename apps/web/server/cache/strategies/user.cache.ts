import type { User } from '@prisma/client'
import { userCache } from '../cache.service'

/**
 * 用户缓存策略
 */
export class UserCacheStrategy {
  private readonly TTL = {
    USER: 60 * 60, // 1 小时
    SESSION: 60 * 60 * 24, // 24 小时
    STATS: 60 * 10 // 10 分钟
  }

  /**
   * 获取用户缓存键
   */
  private getUserKey(id: string): string {
    return `user:${id}`
  }

  /**
   * 获取用户会话缓存键
   */
  private getSessionKey(userId: string): string {
    return `session:${userId}`
  }

  /**
   * 获取用户统计缓存键
   */
  private getStatsKey(userId: string): string {
    return `user:${userId}:stats`
  }

  /**
   * 缓存用户
   */
  async cacheUser(user: User): Promise<void> {
    const key = this.getUserKey(user.id)
    // 不缓存密码
    const { passwordHash, ...userWithoutPassword } = user
    await userCache.set(key, userWithoutPassword, this.TTL.USER)
  }

  /**
   * 获取缓存的用户
   */
  async getUser(id: string): Promise<Omit<User, 'passwordHash'> | null> {
    const key = this.getUserKey(id)
    return await userCache.get<Omit<User, 'passwordHash'>>(key)
  }

  /**
   * 删除用户缓存
   */
  async invalidateUser(id: string): Promise<void> {
    const key = this.getUserKey(id)
    await userCache.delete(key)
  }

  /**
   * 缓存用户会话
   */
  async cacheSession(userId: string, sessionData: any): Promise<void> {
    const key = this.getSessionKey(userId)
    await userCache.set(key, sessionData, this.TTL.SESSION)
  }

  /**
   * 获取缓存的用户会话
   */
  async getSession(userId: string): Promise<any | null> {
    const key = this.getSessionKey(userId)
    return await userCache.get(key)
  }

  /**
   * 删除用户会话缓存
   */
  async invalidateSession(userId: string): Promise<void> {
    const key = this.getSessionKey(userId)
    await userCache.delete(key)
  }

  /**
   * 缓存用户统计信息
   */
  async cacheStats(userId: string, stats: any): Promise<void> {
    const key = this.getStatsKey(userId)
    await userCache.set(key, stats, this.TTL.STATS)
  }

  /**
   * 获取缓存的用户统计信息
   */
  async getStats(userId: string): Promise<any | null> {
    const key = this.getStatsKey(userId)
    return await userCache.get(key)
  }

  /**
   * 删除用户统计缓存
   */
  async invalidateStats(userId: string): Promise<void> {
    const key = this.getStatsKey(userId)
    await userCache.delete(key)
  }

  /**
   * 删除用户所有相关缓存
   */
  async invalidateAll(userId: string): Promise<void> {
    await Promise.all([
      this.invalidateUser(userId),
      this.invalidateSession(userId),
      this.invalidateStats(userId)
    ])
  }
}

// 导出单例
export const userCacheStrategy = new UserCacheStrategy()
