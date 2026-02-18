import { wsManager, type WSMessage } from '../utils/websocket'

export default defineEventHandler(async event => {
  // 检查是否为 WebSocket 升级请求
  if (event.node.req.headers.upgrade !== 'websocket') {
    return {
      error: 'Expected WebSocket upgrade'
    }
  }

  // 使用 Nitro 的 WebSocket 支持
  const peer = await event.$peer

  if (!peer) {
    throw createError({
      statusCode: 500,
      message: 'WebSocket peer not available'
    })
  }

  // 生成客户端 ID
  const clientId = `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  
  // 从查询参数获取用户 ID（实际应用中应该从 JWT 中获取）
  const query = getQuery(event)
  const userId = query.userId as string | undefined

  // 发送消息的辅助函数
  const sendMessage = (message: WSMessage) => {
    peer.send(JSON.stringify(message))
  }

  // 添加客户端到管理器
  wsManager.addClient(clientId, sendMessage, userId)

  // 发送连接成功消息
  sendMessage({
    type: 'system:connected' as any,
    data: {
      clientId,
      message: '连接成功'
    },
    timestamp: new Date()
  })

  // 监听客户端消息
  peer.on('message', (rawMessage: any) => {
    try {
      const message = JSON.parse(rawMessage.toString())
      
      switch (message.type) {
        case 'ping':
          // 心跳响应
          wsManager.updateHeartbeat(clientId)
          sendMessage({
            type: 'pong' as any,
            data: { timestamp: new Date() },
            timestamp: new Date()
          })
          break

        case 'subscribe':
          // 订阅生命体事件
          if (message.entityId) {
            wsManager.subscribeEntity(clientId, message.entityId)
            sendMessage({
              type: 'subscribed' as any,
              data: { entityId: message.entityId },
              timestamp: new Date()
            })
          }
          break

        case 'unsubscribe':
          // 取消订阅生命体事件
          if (message.entityId) {
            wsManager.unsubscribeEntity(clientId, message.entityId)
            sendMessage({
              type: 'unsubscribed' as any,
              data: { entityId: message.entityId },
              timestamp: new Date()
            })
          }
          break

        default:
          console.warn(`[WebSocket] Unknown message type: ${message.type}`)
      }
    } catch (error) {
      console.error('[WebSocket] Failed to parse message:', error)
    }
  })

  // 监听连接关闭
  peer.on('close', () => {
    wsManager.removeClient(clientId)
  })

  // 监听错误
  peer.on('error', (error: any) => {
    console.error(`[WebSocket] Client ${clientId} error:`, error)
    wsManager.removeClient(clientId)
  })
})

