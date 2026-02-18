import { eventRepository } from '../../../database'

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

    // 获取事件列表
    const result = await eventRepository.findByEntityId(id, {
      page: parseInt(query.page as string) || 1,
      pageSize: parseInt(query.pageSize as string) || 20,
      orderBy: { timestamp: 'desc' }
    })

    return {
      success: true,
      data: result
    }
  } catch (error: any) {
    console.error('Get entity events error:', error)
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || '获取事件列表失败'
    })
  }
})
