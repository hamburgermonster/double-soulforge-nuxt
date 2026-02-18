import process from 'node:process'
import { refreshToken, extractToken } from '../../utils/jwt'

export default defineEventHandler(async event => {
  try {
    // 提取旧 Token
    const oldToken = extractToken(event)
    
    if (!oldToken) {
      throw createError({
        statusCode: 401,
        message: '未提供认证令牌'
      })
    }

    // 刷新 Token
    const newToken = refreshToken(oldToken)

    // 更新 Cookie
    setCookie(event, 'token', newToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 // 7天
    })

    return {
      success: true,
      data: {
        token: newToken
      }
    }
  } catch (error: any) {
    console.error('Refresh token error:', error)
    throw createError({
      statusCode: error.statusCode || 401,
      message: error.message || '刷新令牌失败'
    })
  }
})

