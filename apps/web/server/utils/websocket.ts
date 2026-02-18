import type { H3Event } from 'h3'
import { EventEmitter } from 'events'

// WebSocket 事件类型
export enum WSEventType {
  ENTITY_UPDATE = 'entity:update',
  ENTITY_EVOLUTION = 'entity:evolution',
  EVENT_CREATED = 'event:created',
  RELATIONSHIP_CHANGED = 'relationship:changed',
  MEMORY_CREATED = 'memory:created',
  INTERVENTION_APPLIED = 'intervention:applied',
  SYSTEM_NOTIFICATION = 'system:notification'
}

// WebSocket 消息接口
export interface WSMessage {
  type: WSEventType
  data: any
  timestamp: Date
  entityId?: string
  userId?: string
}

// 客户端连接信息
interface ClientConnection {
  id: string
  userId?: string
  entityIds: Set<string>
  send: (message: WSMessage) => void
  lastHeartbeat: Date
}

// WebSocket 管理器
class WebSocketManager extends EventEmitter {
  private clients: Map<string, ClientConnection> = new Map()
  private heartbeatInterval: NodeJS.Timeout | null = null
  private readonly HEARTBEAT_TIMEOUT = 30000 // 30秒

  constructor() {
    super()
    this.startHeartbeatCheck()
  }

  // 添加客户端连接
  addClient(clientId: string, send: (message: WSMessage) => void, userId?: string) {
    const client: ClientConnection = {
      id: clientId,
      userId,
      entityIds: new Set(),
      send,
      lastHeartbeat: new Date()
    }
    this.clients.set(clientId, client)
    console.log(`[WebSocket] Client connected: ${clientId}, total: ${this.clients.size}`)
  }

  // 移除客户端连接
  removeClient(clientId: string) {
    const client = this.clients.get(clientId)
    if (client) {
      this.clients.delete(clientId)
      console.log(`[WebSocket] Client disconnected: ${clientId}, total: ${this.clients.size}`)
    }
  }

  // 订阅生命体事件
  subscribeEntity(clientId: string, entityId: string) {
    const client = this.clients.get(clientId)
    if (client) {
      client.entityIds.add(entityId)
      console.log(`[WebSocket] Client ${clientId} subscribed to entity ${entityId}`)
    }
  }

  // 取消订阅生命体事件
  unsubscribeEntity(clientId: string, entityId: string) {
    const client = this.clients.get(clientId)
    if (client) {
      client.entityIds.delete(entityId)
      console.log(`[WebSocket] Client ${clientId} unsubscribed from entity ${entityId}`)
    }
  }

  // 更新心跳
  updateHeartbeat(clientId: string) {
    const client = this.clients.get(clientId)
    if (client) {
      client.lastHeartbeat = new Date()
    }
  }

  // 广播消息到所有客户端
  broadcast(message: WSMessage) {
    this.clients.forEach(client => {
      try {
        client.send(message)
      } catch (error) {
        console.error(`[WebSocket] Failed to send to client ${client.id}:`, error)
      }
    })
  }

  // 发送消息到特定用户
  sendToUser(userId: string, message: WSMessage) {
    this.clients.forEach(client => {
      if (client.userId === userId) {
        try {
          client.send(message)
        } catch (error) {
          console.error(`[WebSocket] Failed to send to user ${userId}:`, error)
        }
      }
    })
  }

  // 发送消息到订阅了特定生命体的客户端
  sendToEntitySubscribers(entityId: string, message: WSMessage) {
    this.clients.forEach(client => {
      if (client.entityIds.has(entityId)) {
        try {
          client.send(message)
        } catch (error) {
          console.error(`[WebSocket] Failed to send to client ${client.id}:`, error)
        }
      }
    })
  }

  // 启动心跳检查
  private startHeartbeatCheck() {
    this.heartbeatInterval = setInterval(() => {
      const now = new Date()
      const deadClients: string[] = []

      this.clients.forEach((client, clientId) => {
        const timeSinceLastHeartbeat = now.getTime() - client.lastHeartbeat.getTime()
        if (timeSinceLastHeartbeat > this.HEARTBEAT_TIMEOUT) {
          deadClients.push(clientId)
        }
      })

      // 移除超时的客户端
      deadClients.forEach(clientId => {
        this.removeClient(clientId)
      })
    }, 10000) // 每10秒检查一次
  }

  // 停止心跳检查
  stopHeartbeatCheck() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval)
      this.heartbeatInterval = null
    }
  }

  // 获取统计信息
  getStats() {
    return {
      totalClients: this.clients.size,
      clientsByUser: Array.from(this.clients.values()).reduce((acc, client) => {
        if (client.userId) {
          acc[client.userId] = (acc[client.userId] || 0) + 1
        }
        return acc
      }, {} as Record<string, number>)
    }
  }
}

// 单例实例
export const wsManager = new WebSocketManager()

// 辅助函数：发送生命体更新事件
export function emitEntityUpdate(entityId: string, data: any) {
  wsManager.sendToEntitySubscribers(entityId, {
    type: WSEventType.ENTITY_UPDATE,
    data,
    timestamp: new Date(),
    entityId
  })
}

// 辅助函数：发送生命体进化事件
export function emitEntityEvolution(entityId: string, data: any) {
  wsManager.sendToEntitySubscribers(entityId, {
    type: WSEventType.ENTITY_EVOLUTION,
    data,
    timestamp: new Date(),
    entityId
  })
}

// 辅助函数：发送事件创建通知
export function emitEventCreated(entityId: string, data: any) {
  wsManager.sendToEntitySubscribers(entityId, {
    type: WSEventType.EVENT_CREATED,
    data,
    timestamp: new Date(),
    entityId
  })
}

// 辅助函数：发送关系变化通知
export function emitRelationshipChanged(entityId: string, data: any) {
  wsManager.sendToEntitySubscribers(entityId, {
    type: WSEventType.RELATIONSHIP_CHANGED,
    data,
    timestamp: new Date(),
    entityId
  })
}

// 辅助函数：发送记忆创建通知
export function emitMemoryCreated(entityId: string, data: any) {
  wsManager.sendToEntitySubscribers(entityId, {
    type: WSEventType.MEMORY_CREATED,
    data,
    timestamp: new Date(),
    entityId
  })
}

// 辅助函数：发送干预应用通知
export function emitInterventionApplied(entityId: string, userId: string, data: any) {
  wsManager.sendToUser(userId, {
    type: WSEventType.INTERVENTION_APPLIED,
    data,
    timestamp: new Date(),
    entityId,
    userId
  })
}

// 辅助函数：发送系统通知
export function emitSystemNotification(userId: string, data: any) {
  wsManager.sendToUser(userId, {
    type: WSEventType.SYSTEM_NOTIFICATION,
    data,
    timestamp: new Date(),
    userId
  })
}

