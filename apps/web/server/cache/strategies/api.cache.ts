import { apiCache } from '../cache.service'

/**
 * API 响应缓存策略
 */
export class ApiCacheStrategy {
  private readonly TTL = {
    SHORT: 60, // 1 分钟
    MEDIUM: 60 * 5, // 5 分钟
    LONG: 60 * 30 // 30 分钟
  }

  /**
   * 生成 API 缓存键
   */
  private getApiKey(path: string, params?: Record<string, any>): string {
    const paramStr = params ? JSON.stringify(params) : ''
    return `api:${path}:${paramStr}`
  }

  /**
   * 缓存 API 响应
   */
  async cacheResponse(
    path: string,
    response: any,
    ttl: number = this.TTL.MEDIUM,
    params?: Record<string, any>
  ): Promise<void> {
    const key = this.getApiKey(path, params)
    await apiCache.set(key, response, ttl)
  }

  /**
   * 获取缓存的 API 响应
   */
  async getResponse<T = any>(path: string, params?: Record<string, any>): Promise<T | null> {
    const key = this.getApiKey(path, params)
    return await apiCache.get<T>(key)
  }

  /**
   * 删除 API 响应缓存
   */
  async invalidateResponse(path: string, params?: Record<string, any>): Promise<void> {
    const key = this.getApiKey(path, params)
    await apiCache.delete(key)
  }

  /**
   * 删除路径下所有缓存
   */
  async invalidatePath(path: string): Promise<number> {
    const pattern = `api:${path}:*`
    return await apiCache.deletePattern(pattern)
  }

  /**
   * 缓存装饰器
   */
  withCache<T>(
    path: string,
    factory: () => Promise<T>,
    ttl: number = this.TTL.MEDIUM,
    params?: Record<string, any>
  ): Promise<T> {
    return apiCache.getOrSet(this.getApiKey(path, params), factory, ttl)
  }
}

// 导出单例
export const apiCacheStrategy = new ApiCacheStrategy()
