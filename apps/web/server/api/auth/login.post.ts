import process from 'node:process'
import { userRepository } from '../../database'
import { generateToken } from '../../utils/jwt'
import { z } from 'zod'
import bcrypt from 'bcryptjs'

const LoginSchema = z.object({
  email: z.string().email('邮箱格式不正确'),
  password: z.string().min(6, '密码至少6位')
})

export default defineEventHandler(async event => {
  try {
    const body = await readBody(event)

    // 验证输入
    const result = LoginSchema.safeParse(body)
    if (!result.success) {
      throw createError({
        statusCode: 400,
        message: '输入数据验证失败',
        data: result.error.errors
      })
    }

    const { email, password } = result.data

    // 查找用户
    const user = await userRepository.findByEmail(email)
    if (!user) {
      throw createError({
        statusCode: 401,
        message: '邮箱或密码错误'
      })
    }

    // 验证密码
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash)
    if (!isPasswordValid) {
      throw createError({
        statusCode: 401,
        message: '邮箱或密码错误'
      })
    }

    // 生成 Token
    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role as 'user' | 'admin'
    })

    // 设置 Cookie
    setCookie(event, 'token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 // 7天
    })

    return {
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          role: user.role
        }
      }
    }
  } catch (error: any) {
    console.error('Login error:', error)
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || '登录失败'
    })
  }
})

