export default defineEventHandler(async (event) => {
  try {
    const shareId = getRouterParam(event, 'id')

    if (!shareId) {
      throw createError({
        statusCode: 400,
        message: '缺少分享 ID'
      })
    }

    // 从 Redis 获取分享数据
    const redis = (await import('../../../cache/client')).default
    const data = await redis.get(`share:${shareId}`)

    if (!data) {
      throw createError({
        statusCode: 404,
        message: '分享链接已过期或不存在'
      })
    }

    const shareData = JSON.parse(data)

    return {
      success: true,
      data: shareData
    }
  } catch (error: any) {
    console.error('Get share error:', error)
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || '获取分享数据失败'
    })
  }
})

