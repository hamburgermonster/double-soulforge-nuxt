import { memoryRepository } from '../../../database'
import { memoryManager } from '../../../services'

export default defineEventHandler(async event => {
  try {
    const id = getRouterParam(event, 'id')
    const query = getQuery(event)

    if (!id) {
      throw createError({
        statusCode: 400,
        message: '缺少生命体 ID'
      })
    }

    // 获取记忆列表
    const result = await memoryRepository.findByEntityId(id, {
      page: parseInt(query.page as string) || 1,
      pageSize: parseInt(query.pageSize as string) || 20,
      orderBy: { importance: 'desc' }
    })

    // 获取记忆统计
    const stats = await memoryManager.getMemoryStats(id)

    return {
      success: true,
      data: {
        ...result,
        stats
      }
    }
  } catch (error: any) {
    console.error('Get entity memories error:', error)
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || '获取记忆列表失败'
    })
  }
})
