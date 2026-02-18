import { entityRepository, relationshipRepository, userRepository } from '../../database'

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
    const userEntityIds = userEntities.items.map(e => e.id)

    if (userEntityIds.length === 0) {
      return {
        success: true,
        data: {
          nodes: [],
          edges: []
        }
      }
    }

    // 获取所有相关生命体
    const allRelatedEntities = new Set<string>(userEntityIds)

    // 获取所有关系
    const allRelationships = await relationshipRepository.findMany({
      where: {
        OR: [{ entityId: { in: userEntityIds } }, { targetId: { in: userEntityIds } }]
      },
      include: {
        entity: true,
        target: true
      }
    })

    // 收集所有相关生命体
    allRelationships.forEach(rel => {
      allRelatedEntities.add(rel.entityId)
      allRelatedEntities.add(rel.targetId)
    })

    // 获取所有相关生命体的详细信息
    const entities = await entityRepository.findMany({
      where: {
        id: { in: Array.from(allRelatedEntities) }
      }
    })

    // 构建节点
    const nodes = entities.map(e => ({
      id: e.id,
      label: e.name,
      prototype: e.prototype,
      status: e.status,
      isUserEntity: userEntityIds.includes(e.id)
    }))

    // 构建边
    const edges = allRelationships.map(rel => ({
      id: rel.id,
      from: rel.entityId,
      to: rel.targetId,
      type: rel.type,
      strength: rel.strength,
      label: `${rel.type} (${rel.strength})`
    }))

    return {
      success: true,
      data: {
        nodes,
        edges
      }
    }
  } catch (error: any) {
    console.error('Get community network error:', error)
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || '获取社区网络失败'
    })
  }
})
