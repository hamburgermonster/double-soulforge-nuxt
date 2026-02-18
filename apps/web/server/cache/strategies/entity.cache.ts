import type { Entity } from '@prisma/client'
import { entityCache } from '../cache.service'

/**
 * 生命体缓存策略
 */
export class EntityCacheStrategy {
  private readonly TTL = {
    ENTITY: 60 * 60, // 1 小时
    LIST: 60 * 5, // 5 分钟
    STATS: 60 * 10 // 10 分钟
  }

  /**
   * 获取生命体缓存键
   */
  private getEntityKey(id: string): string {
    return `entity:${id}`
  }

  /**
   * 获取用户生命体列表缓存键
   */
  private getUserEntitiesKey(userId: string): string {
    return `user:${userId}:entities`
  }

  /**
   * 获取生命体统计缓存键
   */
  private getStatsKey(id: string): string {
    return `entity:${id}:stats`
  }

  /**
   * 缓存生命体
   */
  async cacheEntity(entity: Entity): Promise<void> {
    const key = this.getEntityKey(entity.id)
    await entityCache.set(key, entity, this.TTL.ENTITY)
  }

  /**
   * 获取缓存的生命体
   */
  async getEntity(id: string): Promise<Entity | null> {
    const key = this.getEntityKey(id)
    return await entityCache.get<Entity>(key)
  }

  /**
   * 删除生命体缓存
   */
  async invalidateEntity(id: string): Promise<void> {
    const key = this.getEntityKey(id)
    await entityCache.delete(key)
  }

  /**
   * 缓存用户生命体列表
   */
  async cacheUserEntities(userId: string, entities: Entity[]): Promise<void> {
    const key = this.getUserEntitiesKey(userId)
    await entityCache.set(key, entities, this.TTL.LIST)
  }

  /**
   * 获取缓存的用户生命体列表
   */
  async getUserEntities(userId: string): Promise<Entity[] | null> {
    const key = this.getUserEntitiesKey(userId)
    return await entityCache.get<Entity[]>(key)
  }

  /**
   * 删除用户生命体列表缓存
   */
  async invalidateUserEntities(userId: string): Promise<void> {
    const key = this.getUserEntitiesKey(userId)
    await entityCache.delete(key)
  }

  /**
   * 缓存生命体统计信息
   */
  async cacheStats(id: string, stats: any): Promise<void> {
    const key = this.getStatsKey(id)
    await entityCache.set(key, stats, this.TTL.STATS)
  }

  /**
   * 获取缓存的生命体统计信息
   */
  async getStats(id: string): Promise<any | null> {
    const key = this.getStatsKey(id)
    return await entityCache.get(key)
  }

  /**
   * 删除生命体统计缓存
   */
  async invalidateStats(id: string): Promise<void> {
    const key = this.getStatsKey(id)
    await entityCache.delete(key)
  }

  /**
   * 删除生命体所有相关缓存
   */
  async invalidateAll(entityId: string, userId: string): Promise<void> {
    await Promise.all([
      this.invalidateEntity(entityId),
      this.invalidateStats(entityId),
      this.invalidateUserEntities(userId)
    ])
  }

  /**
   * 预热缓存
   */
  async warmup(entities: Entity[]): Promise<void> {
    const promises = entities.map(entity => this.cacheEntity(entity))
    await Promise.all(promises)
  }
}

// 导出单例
export const entityCacheStrategy = new EntityCacheStrategy()
