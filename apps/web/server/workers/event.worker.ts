import { Worker } from 'bullmq'
import { eventQueue } from '../queue/client'
import { entityRepository, eventRepository } from '../database'
import { memoryManager } from '../services/memory-manager.service'
import { contentGenService } from '../services/content-gen.service'
import type { EventJobData } from '../queue'

/**
 * 事件生成 Worker
 * 处理事件生成任务
 */
export class EventWorker {
  private worker: Worker

  constructor() {
    this.worker = new Worker(
      'event',
      async job => {
        const data = job.data as EventJobData

        try {
          await this.processEventGeneration(data)
          return { success: true, entityId: data.entityId }
        } catch (error) {
          console.error('Event generation job failed:', error)
          throw error
        }
      },
      {
        connection: {
          host: process.env.REDIS_HOST || 'localhost',
          port: parseInt(process.env.REDIS_PORT || '6379'),
          password: process.env.REDIS_PASSWORD
        },
        concurrency: 5
      }
    )

    this.setupEventListeners()
  }

  /**
   * 处理事件生成任务
   */
  private async processEventGeneration(data: EventJobData) {
    console.log(`Processing event generation for entity ${data.entityId}`)

    // 获取生命体信息
    const entity = await entityRepository.findById(data.entityId)
    if (!entity) {
      throw new Error(`Entity ${data.entityId} not found`)
    }

    // 创建事件
    const event = await eventRepository.create({
      entity: { connect: { id: data.entityId } },
      type: data.eventType,
      title: `${data.eventType} 事件`,
      description: `${entity.name} 经历了一个 ${data.eventType} 事件`,
      participants: [data.entityId],
      impact: data.context?.impact || {},
      timestamp: new Date(),
      virtualTime: data.virtualTime,
      metadata: data.context
    })

    console.log(`Event created: ${event.title}`)

    // 创建相关记忆
    await memoryManager.createMemory({
      entityId: data.entityId,
      content: event.description,
      importance: 50,
      emotionalValence: 0,
      virtualTime: data.virtualTime
    })

    console.log(`Event generation completed for entity ${data.entityId}`)
  }

  /**
   * 设置事件监听器
   */
  private setupEventListeners() {
    this.worker.on('completed', job => {
      console.log(`Event generation job ${job.id} completed`)
    })

    this.worker.on('failed', (job, err) => {
      console.error(`Event generation job ${job?.id} failed:`, err)
    })

    this.worker.on('error', err => {
      console.error('Event worker error:', err)
    })
  }

  /**
   * 关闭 Worker
   */
  async close() {
    await this.worker.close()
  }
}

// 导出单例
export const eventWorker = new EventWorker()
