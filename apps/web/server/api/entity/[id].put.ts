import { entityRepository } from '../../database'
import { UpdateEntitySchema } from 'shared-types/schemas'
import { entityCacheStrategy } from '../../cache'

export default defineEventHandler(async event => {
  try {
    const id = getRouterParam(event, 'id')
    const body = await readBody(event)

    if (!id) {
      throw createError({
        statusCode: 400,
        message: '缺少生命体 ID'
      })
    }

    // 验证输入
    const result = UpdateEntitySchema.safeParse(body)
    if (!result.success) {
      throw createError({
        statusCode: 400,
        message: '输入数据验证失败',
        data: result.error.errors
      })
    }

    // 更新生命体
    const entity = await entityRepository.update(id, result.data)

    // 清除缓存
    await entityCacheStrategy.invalidateEntity(id)

    return {
      success: true,
      data: entity
    }
  } catch (error: any) {
    console.error('Update entity error:', error)
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || '更新生命体失败'
    })
  }
})
