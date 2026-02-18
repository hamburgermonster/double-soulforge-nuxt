import { entityRepository } from '../../database'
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

    // 检查生命体是否存在
    const entity = await entityRepository.findById(id)
    if (!entity) {
      throw createError({
        statusCode: 404,
        message: '生命体不存在'
      })
    }

    // 软删除生命体
    await entityRepository.delete(id)

    // 清除缓存
    await entityCacheStrategy.invalidateEntity(id)

    return {
      success: true,
      message: '生命体已删除'
    }
  } catch (error: any) {
    console.error('Delete entity error:', error)
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || '删除生命体失败'
    })
  }
})

