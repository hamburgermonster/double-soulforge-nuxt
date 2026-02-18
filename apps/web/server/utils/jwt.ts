import process from 'node:process'
import jwt from 'jsonwebtoken'

// JWT 配置
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production'
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d'

// JWT Payload 接口
export interface JWTPayload {
  userId: string
  email: string
  role: 'user' | 'admin'
  iat?: number
  exp?: number
}

// 生成 JWT Token
export function generateToken(payload: Omit<JWTPayload, 'iat' | 'exp'>): string {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN
  })
}

// 验证 JWT Token
export function verifyToken(token: string): JWTPayload {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload
  }
  catch {
    throw new Error('Invalid or expired token')
  }
}

// 从请求中提取 Token
export function extractToken(event: any): string | null {
  // 从 Authorization header 中提取
  const authHeader = getHeader(event, 'authorization')
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7)
  }

  // 从 Cookie 中提取
  const cookies = parseCookies(event)
  if (cookies.token) {
    return cookies.token
  }

  // 从查询参数中提取（用于 WebSocket）
  const query = getQuery(event)
  if (query.token) {
    return query.token as string
  }

  return null
}

// 刷新 Token
export function refreshToken(oldToken: string): string {
  const payload = verifyToken(oldToken)
  
  // 移除旧的时间戳
  const { iat, exp, ...newPayload } = payload
  
  return generateToken(newPayload)
}

