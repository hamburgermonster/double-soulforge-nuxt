import { requireAuth } from '../../utils/auth'
import { userRepository } from '../../database'

export default defineEventHandler(async event => {
  try {
    const user = requireAuth(event)

    // 获取完整用户信息
    const userInfo = await userRepository.findById(user.userId)

    if (!userInfo) {
      throw createError({
        statusCode: 404,
        message: '用户不存在'
      })
    }

    return {
      success: true,
      data: {
        id: userInfo.id,
        email: userInfo.email,
        username: userInfo.username,
        role: userInfo.role,
        createdAt: userInfo.createdAt
      }
    }
  } catch (error: any) {
    console.error('Get user info error:', error)
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || '获取用户信息失败'
    })
  }
})

