import { interventionRepository } from '../../database'

export default defineEventHandler(async event => {
  try {
    const id = getRouterParam(event, 'id')

    if (!id) {
      throw createError({
        statusCode: 400,
        message: '缺少干预记录 ID'
      })
    }

    // 检查干预记录是否存在
    const intervention = await interventionRepository.findById(id)
    if (!intervention) {
      throw createError({
        statusCode: 404,
        message: '干预记录不存在'
      })
    }

    // 删除干预记录
    await interventionRepository.delete(id)

    return {
      success: true,
      message: '干预记录已删除'
    }
  } catch (error: any) {
    console.error('Delete intervention error:', error)
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || '删除干预记录失败'
    })
  }
})

