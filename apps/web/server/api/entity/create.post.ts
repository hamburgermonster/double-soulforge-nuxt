import { entityRepository, userRepository } from '../../database'
import { CreateEntitySchema } from 'shared-types/schemas'

export default defineEventHandler(async event => {
  try {
    // 解析请求体
    const body = await readBody(event)

    // 处理测试用户 ID（开发环境）
    let userId = body.userId
    if (userId === 'test-user-id' || !userId) {
      // 查找或创建测试用户
      const testUser = await userRepository.findByEmail('test@soulforge.com')
      if (testUser) {
        userId = testUser.id
      } else {
        // 如果测试用户不存在，返回错误提示运行 seed
        throw createError({
          statusCode: 400,
          message: '测试用户不存在，请先运行 pnpm db:seed 创建种子数据'
        })
      }
    }

    // 准备验证数据
    const validationData = {
      ...body,
      userId
    }

    // 验证输入
    const result = CreateEntitySchema.safeParse(validationData)
    if (!result.success) {
      console.error('Validation errors:', JSON.stringify(result.error.errors, null, 2))
      throw createError({
        statusCode: 400,
        message: '输入数据验证失败',
        data: result.error.errors
      })
    }

    const data = result.data

    // 创建生命体
    const entity = await entityRepository.create({
      user: { connect: { id: data.userId } },
      name: data.name,
      avatar: data.avatar,
      prototype: data.prototype,
      personality: data.personality,
      goals: data.goals,
      status: 'active'
    })

    return {
      success: true,
      data: entity
    }
  } catch (error: any) {
    console.error('Create entity error:', error)

    // 如果是 createError，直接抛出（保留 data 字段）
    if (error.statusCode) {
      throw error
    }

    // 其他错误，包装成 createError
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || '创建生命体失败',
      data: error.data
    })
  }
})
