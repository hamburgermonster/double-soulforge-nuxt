import { eventRepository, entityRepository, userRepository } from '../../database'

export default defineEventHandler(async event => {
  try {
    const query = getQuery(event)
    const userId = query.userId as string
    const startTime = query.startTime ? new Date(query.startTime as string) : undefined
    const endTime = query.endTime ? new Date(query.endTime as string) : undefined

    if (!userId) {
      throw createError({
        statusCode: 400,
        message: '缺少 userId 参数'
      })
    }

    // 处理测试用户 ID（开发环境）
    let actualUserId = userId
    if (userId === 'test-user-id') {
      const testUser = await userRepository.findByEmail('test@soulforge.com')
      if (testUser) {
        actualUserId = testUser.id
      } else {
        throw createError({
          statusCode: 400,
          message: '测试用户不存在，请先运行 pnpm db:seed 创建种子数据'
        })
      }
    }

    // 获取用户的生命体
    const userEntities = await entityRepository.findByUserId(actualUserId, {
      page: 1,
      pageSize: 100
    })
    const userEntityIds = userEntities.items.map(e => e.id)

    if (userEntityIds.length === 0) {
      return {
        success: true,
        data: {
          items: [],
          total: 0
        }
      }
    }

    // 获取所有相关生命体
    const allRelatedEntities = new Set<string>(userEntityIds)

    const relationships = await entityRepository.findMany({
      where: {
        OR: [
          { relationships: { some: { entityId: { in: userEntityIds } } } },
          { targetRels: { some: { targetId: { in: userEntityIds } } } }
        ]
      },
      select: { id: true }
    })

    relationships.forEach(e => allRelatedEntities.add(e.id))

    // 构建时间范围查询
    const where: any = {
      entityId: { in: Array.from(allRelatedEntities) }
    }

    if (startTime || endTime) {
      where.timestamp = {}
      if (startTime) where.timestamp.gte = startTime
      if (endTime) where.timestamp.lte = endTime
    }

    const page = parseInt(query.page as string) || 1
    const pageSize = parseInt(query.pageSize as string) || 50
    const skip = (page - 1) * pageSize

    // 获取时间轴事件
    const prisma = (await import('../../database/client')).default
    const [events, total] = await Promise.all([
      prisma.event.findMany({
        where,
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
      prisma.event.count({ where })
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
    console.error('Get community timeline error:', error)
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || '获取社区时间轴失败'
    })
  }
})
