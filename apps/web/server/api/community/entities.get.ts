import { entityRepository, userRepository } from '../../database'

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

    // 获取这些生命体的关系网络中的所有其他生命体
    const userEntityIds = userEntities.items.map(e => e.id)

    // 获取所有相关生命体
    const relatedEntities = await entityRepository.findMany({
      where: {
        OR: [
          { relationships: { some: { entityId: { in: userEntityIds } } } },
          { targetRels: { some: { targetId: { in: userEntityIds } } } }
        ],
        id: { notIn: userEntityIds } // 排除用户自己的生命体
      },
      take: 100
    })

    return {
      success: true,
      data: {
        userEntities: userEntities.items,
        communityEntities: relatedEntities,
        total: userEntities.items.length + relatedEntities.length
      }
    }
  } catch (error: any) {
    console.error('Get community entities error:', error)
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || '获取社区生命体失败'
    })
  }
})
