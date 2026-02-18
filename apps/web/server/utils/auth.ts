import type { JWTPayload } from '../utils/jwt'

// 权限检查函数
export function requireAuth(event: any): JWTPayload {
  const user = event.context.user

  if (!user) {
    throw createError({
      statusCode: 401,
      message: '需要登录'
    })
  }

  return user
}

// 管理员权限检查
export function requireAdmin(event: any): JWTPayload {
  const user = requireAuth(event)

  if (user.role !== 'admin') {
    throw createError({
      statusCode: 403,
      message: '需要管理员权限'
    })
  }

  return user
}

// 资源所有权检查
export async function requireOwnership(
  event: any,
  resourceUserId: string
): Promise<JWTPayload> {
  const user = requireAuth(event)

  // 管理员可以访问所有资源
  if (user.role === 'admin') {
    return user
  }

  // 检查是否为资源所有者
  if (user.userId !== resourceUserId) {
    throw createError({
      statusCode: 403,
      message: '无权访问此资源'
    })
  }

  return user
}

// 权限装饰器工厂
export function withAuth(handler: (event: any, user: JWTPayload) => any) {
  return defineEventHandler(async event => {
    const user = requireAuth(event)
    return handler(event, user)
  })
}

export function withAdmin(handler: (event: any, user: JWTPayload) => any) {
  return defineEventHandler(async event => {
    const user = requireAdmin(event)
    return handler(event, user)
  })
}

