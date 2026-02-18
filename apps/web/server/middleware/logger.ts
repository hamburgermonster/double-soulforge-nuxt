// 日志级别
export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR'
}

// 日志接口
interface LogEntry {
  timestamp: Date
  level: LogLevel
  method: string
  path: string
  statusCode?: number
  duration?: number
  userId?: string
  ip?: string
  userAgent?: string
  error?: any
  requestId: string
}

// 生成请求 ID
function generateRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

// 格式化日志
function formatLog(entry: LogEntry): string {
  const parts = [
    `[${entry.timestamp.toISOString()}]`,
    `[${entry.level}]`,
    `[${entry.requestId}]`,
    `${entry.method} ${entry.path}`
  ]

  if (entry.statusCode) {
    parts.push(`- ${entry.statusCode}`)
  }

  if (entry.duration !== undefined) {
    parts.push(`- ${entry.duration}ms`)
  }

  if (entry.userId) {
    parts.push(`- User: ${entry.userId}`)
  }

  if (entry.ip) {
    parts.push(`- IP: ${entry.ip}`)
  }

  if (entry.error) {
    parts.push(`\n  Error: ${entry.error.message || entry.error}`)
    if (entry.error.stack) {
      parts.push(`\n  Stack: ${entry.error.stack}`)
    }
  }

  return parts.join(' ')
}

// 记录日志
function writeLog(entry: LogEntry) {
  const formattedLog = formatLog(entry)

  switch (entry.level) {
    case LogLevel.DEBUG:
      console.debug(formattedLog)
      break
    case LogLevel.INFO:
      console.log(formattedLog)
      break
    case LogLevel.WARN:
      console.warn(formattedLog)
      break
    case LogLevel.ERROR:
      console.error(formattedLog)
      break
  }

  // 在生产环境中，可以将日志发送到日志服务
  // 例如：Sentry, LogRocket, CloudWatch 等
}

// 判断是否需要记录日志
function shouldLog(path: string): boolean {
  // 跳过静态资源和健康检查
  const skipPaths = [
    '/_nuxt/',
    '/favicon.ico',
    '/api/health'
  ]

  return !skipPaths.some(skip => path.startsWith(skip))
}

// 日志中间件
export default defineEventHandler(async event => {
  const path = event.path

  // 只记录 API 路由和 WebSocket 路由的日志
  if (!path.startsWith('/api/') && !path.startsWith('/ws')) {
    return
  }

  if (!shouldLog(path)) {
    return
  }

  const requestId = generateRequestId()
  const startTime = Date.now()
  const method = event.method
  const ip = getRequestIP(event, { xForwardedFor: true })
  const userAgent = getHeader(event, 'user-agent')
  const user = event.context.user

  // 将请求 ID 附加到上下文
  event.context.requestId = requestId

  // 记录请求开始
  const logEntry: LogEntry = {
    timestamp: new Date(),
    level: LogLevel.INFO,
    method,
    path,
    userId: user?.userId,
    ip,
    userAgent,
    requestId
  }

  writeLog(logEntry)

  // 监听响应
  event.node.res.on('finish', () => {
    const duration = Date.now() - startTime
    const statusCode = event.node.res.statusCode

    const responseLog: LogEntry = {
      timestamp: new Date(),
      level: statusCode >= 400 ? LogLevel.ERROR : LogLevel.INFO,
      method,
      path,
      statusCode,
      duration,
      userId: user?.userId,
      ip,
      requestId
    }

    writeLog(responseLog)
  })

})

