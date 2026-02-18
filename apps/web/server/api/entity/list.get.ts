import { entityRepository, userRepository } from '../../database'
// Nuxt auto-imports: defineEventHandler, getQuery, createError

export default defineEventHandler(async event => {
  try {
    const query = getQuery(event)
    let userId = query.userId as string

    if (!userId) {
      throw createError({
        statusCode: 400,
        message: '缺少 userId 参数'
      })
    }

    // 处理测试用户 ID（开发环境）
    if (userId === 'test-user-id') {
      const testUser = await userRepository.findByEmail('test@soulforge.com')
      if (testUser) {
        userId = testUser.id
      } else {
        throw createError({
          statusCode: 400,
          message: '测试用户不存在，请先运行 pnpm db:seed 创建种子数据'
        })
      }
    }

    // 获取用户的生命体列表
    const result = await entityRepository.findByUserId(userId, {
      page: parseInt(query.page as string) || 1,
      pageSize: parseInt(query.pageSize as string) || 10
    })

    return {
      success: true,
      data: result
    }
  } catch (error: any) {
    console.error('List entities error:', error)
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || '获取生命体列表失败'
    })
  }
})
