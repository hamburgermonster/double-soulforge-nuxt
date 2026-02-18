// 导出缓存服务
export { default as redis } from './client'
export { CacheService, cacheService, entityCache, userCache, apiCache } from './cache.service'

// 导出缓存策略
export { EntityCacheStrategy, entityCacheStrategy } from './strategies/entity.cache'
export { UserCacheStrategy, userCacheStrategy } from './strategies/user.cache'
export { ApiCacheStrategy, apiCacheStrategy } from './strategies/api.cache'
