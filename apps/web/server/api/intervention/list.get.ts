import { interventionRepository } from '../../database'

export default defineEventHandler(async event => {
  try {
    const query = getQuery(event)
    const userId = query.userId as string
    const entityId = query.entityId as string
    const page = parseInt(query.page as string) || 1
    const limit = parseInt(query.limit as string) || 20

    if (!userId && !entityId) {
      throw createError({
        statusCode: 400,
        message: '需要提供 userId 或 entityId'
      })
    }

    // 查询干预记录
    const interventions = await interventionRepository.findMany({
      where: {
        ...(userId && { userId }),
        ...(entityId && { entityId })
      },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { timestamp: 'desc' },
      include: {
        entity: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        }
      }
    })

    // 获取总数
    const total = await interventionRepository.count({
      where: {
        ...(userId && { userId }),
        ...(entityId && { entityId })
      }
    })

    return {
      success: true,
      data: {
        interventions,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      }
    }
  } catch (error: any) {
    console.error('List interventions error:', error)
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || '获取干预记录失败'
    })
  }
})

