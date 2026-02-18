import { interventionRepository } from '../../database'
import { CreateInterventionSchema } from 'shared-types/schemas'
import { memoryManager } from '../../services'

export default defineEventHandler(async event => {
  try {
    const body = await readBody(event)

    // 验证输入
    const result = CreateInterventionSchema.safeParse(body)
    if (!result.success) {
      throw createError({
        statusCode: 400,
        message: '输入数据验证失败',
        data: result.error.errors
      })
    }

    const data = result.data

    // 检查今日干预次数
    const maxInterventions = parseInt(process.env.MAX_INTERVENTIONS_PER_DAY || '3')
    const hasReachedLimit = await interventionRepository.hasReachedDailyLimit(
      data.userId,
      maxInterventions
    )

    if (hasReachedLimit) {
      throw createError({
        statusCode: 429,
        message: `今日干预次数已达上限（${maxInterventions}次）`
      })
    }

    // 创建干预记录
    const intervention = await interventionRepository.create({
      user: { connect: { id: data.userId } },
      entity: { connect: { id: data.entityId } },
      type: data.type,
      content: data.content,
      cost: data.cost,
      timestamp: new Date()
    })

    // 根据干预类型执行相应操作
    if (data.type === 'knowledge') {
      // 创建知识记忆
      await memoryManager.createMemory({
        entityId: data.entityId,
        content: `用户投喂的知识：${data.content}`,
        importance: 70,
        emotionalValence: 20,
        virtualTime: new Date()
      })
    }

    return {
      success: true,
      data: intervention,
      message: '干预成功'
    }
  } catch (error: any) {
    console.error('Create intervention error:', error)
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || '创建干预失败'
    })
  }
})
