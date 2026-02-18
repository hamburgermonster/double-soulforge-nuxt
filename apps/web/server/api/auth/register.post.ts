import process from 'node:process'
import { userRepository } from '../../database'
import { generateToken } from '../../utils/jwt'
import { z } from 'zod'
import bcrypt from 'bcryptjs'

const RegisterSchema = z.object({
  email: z.string().email('邮箱格式不正确'),
  username: z.string().min(2, '用户名至少2位').max(20, '用户名最多20位'),
  password: z.string().min(6, '密码至少6位').max(50, '密码最多50位')
})

export default defineEventHandler(async event => {
  try {
    const body = await readBody(event)

    // 验证输入
    const result = RegisterSchema.safeParse(body)
    if (!result.success) {
      throw createError({
        statusCode: 400,
        message: '输入数据验证失败',
        data: result.error.errors
      })
    }

    const { email, username, password } = result.data

    // 检查邮箱是否已存在
    const existingUser = await userRepository.findByEmail(email)
    if (existingUser) {
      throw createError({
        statusCode: 409,
        message: '该邮箱已被注册'
      })
    }

    // 加密密码
    const passwordHash = await bcrypt.hash(password, 10)

    // 创建用户
    const user = await userRepository.create({
      email,
      username,
      passwordHash,
      role: 'user'
    })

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
      },
      message: '注册成功'
    }
  } catch (error: any) {
    console.error('Register error:', error)
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || '注册失败'
    })
  }
})

