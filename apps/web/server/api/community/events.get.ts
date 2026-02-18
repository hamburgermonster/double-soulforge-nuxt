import { eventRepository, entityRepository } from '../../database'

export default defineEventHandler(async event => {
  try {
    const query = getQuery(event)
    const userId = query.userId as string

    if (!userId) {
      throw createError({
        statusCode: 400,
        message: '缺少 userId 参数'
      })
    }

    // 获取用户的所有生命体 ID
    const userEntities = await entityRepository.findMany({
      where: { userId },
      select: { id: true }
    })
    const entityIds = userEntities.map(e => e.id)

    if (entityIds.length === 0) {
      return {
        success: true,
        data: {
          items: [],
          total: 0,
          page: 1,
          pageSize: parseInt(query.pageSize as string) || 20
        }
      }
    }

    // 获取这些生命体及其关系网络中的所有事件
    const page = parseInt(query.page as string) || 1
    const pageSize = parseInt(query.pageSize as string) || 20
    const skip = (page - 1) * pageSize

    // 获取所有相关生命体的关系网络
    const allRelatedEntities = new Set<string>(entityIds)

    // 获取所有关系，找出相关的其他生命体
    const relationships = await entityRepository.findMany({
      where: {
        OR: [
          { id: { in: entityIds } },
          { relationships: { some: { entityId: { in: entityIds } } } },
          { targetRels: { some: { targetId: { in: entityIds } } } }
        ]
      },
      select: { id: true }
    })

    relationships.forEach(e => allRelatedEntities.add(e.id))

    // 获取所有相关生命体的事件
    const prisma = (await import('../../database/client')).default
    const [events, total] = await Promise.all([
      prisma.event.findMany({
        where: {
          entityId: { in: Array.from(allRelatedEntities) }
        },
        orderBy: { timestamp: 'desc' },
        skip,
        take: pageSize,
        include: {
          entity: {
            select: {
              id: true,
              name: true,
              avatar: true,
              prototype: true
            }
          }
        }
      }),
      prisma.event.count({
        where: {
          entityId: { in: Array.from(allRelatedEntities) }
        }
      })
    ])

    return {
      success: true,
      data: {
        items: events,
        total,
        page,
        pageSize
      }
    }
  } catch (error: any) {
    console.error('Get community events error:', error)
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || '获取社区事件失败'
    })
  }
})
