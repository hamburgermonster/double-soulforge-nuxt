import { entityRepository, eventRepository, memoryRepository } from '../../database'
import { entityCacheStrategy } from '../../cache'

export default defineEventHandler(async event => {
  try {
    const id = getRouterParam(event, 'id')

    if (!id) {
      throw createError({
        statusCode: 400,
        message: '缺少生命体 ID'
      })
    }

    // 尝试从缓存获取
    let entity = await entityCacheStrategy.getEntity(id)

    if (!entity) {
      // 从数据库获取
      entity = await entityRepository.findById(id)

      if (!entity) {
        throw createError({
          statusCode: 404,
          message: '生命体不存在'
        })
      }

      // 缓存
      await entityCacheStrategy.cacheEntity(entity)
    }

    // 获取统计信息
    const [eventCount, memoryCount, relationships] = await Promise.all([
      eventRepository.count({ where: { entityId: id } }),
      memoryRepository.count({ where: { entityId: id } }),
      entityRepository.findWithRelationships(id).then(e => e?.relationships || [])
    ])

    return {
      success: true,
      data: {
        entity,
        stats: {
          eventCount,
          memoryCount,
          relationshipCount: relationships.length
        }
      }
    }
  } catch (error: any) {
    console.error('Get entity error:', error)
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || '获取生命体信息失败'
    })
  }
})
