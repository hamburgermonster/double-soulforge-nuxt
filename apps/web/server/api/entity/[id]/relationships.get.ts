import { relationshipRepository } from '../../../database'

export default defineEventHandler(async event => {
  try {
    const id = getRouterParam(event, 'id')

    if (!id) {
      throw createError({
        statusCode: 400,
        message: '缺少生命体 ID'
      })
    }

    // 获取关系网络
    const network = await relationshipRepository.getNetwork(id)

    // 按类型统计
    const stats = await relationshipRepository.countByType(id)

    return {
      success: true,
      data: {
        network,
        stats
      }
    }
  } catch (error: any) {
    console.error('Get entity relationships error:', error)
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || '获取关系网络失败'
    })
  }
})
