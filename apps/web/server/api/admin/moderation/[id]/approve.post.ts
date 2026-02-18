import { defineEventHandler, getRouterParam } from 'h3'
import { db } from '../../../database/client'

export default defineEventHandler(async (event) => {
  try {
    const id = getRouterParam(event, 'id')
    
    if (!id) {
      throw createError({
        statusCode: 400,
        message: '缺少审核项ID'
      })
    }

    // 更新审核状态
    await db.moderationItem.update({
      where: { id },
      data: {
        status: 'approved',
        reviewedAt: new Date()
      }
    })

    return {
      success: true,
      message: '审核通过'
    }
  } catch (error) {
    console.error('Approve moderation error:', error)
    throw createError({
      statusCode: 500,
      message: '审核操作失败'
    })
  }
})

