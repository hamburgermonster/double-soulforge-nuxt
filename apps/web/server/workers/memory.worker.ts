import { Worker } from 'bullmq'
import { memoryQueue } from '../queue/client'
import { memoryManager } from '../services/memory-manager.service'
import type { MemoryJobData } from '../queue'

/**
 * 记忆压缩 Worker
 * 处理记忆压缩和清理任务
 */
export class MemoryWorker {
  private worker: Worker

  constructor() {
    this.worker = new Worker(
      'memory',
      async job => {
        const data = job.data as MemoryJobData

        try {
          await this.processMemoryCompression(data)
          return { success: true, entityId: data.entityId }
        } catch (error) {
          console.error('Memory compression job failed:', error)
          throw error
        }
      },
      {
        connection: {
          host: process.env.REDIS_HOST || 'localhost',
          port: parseInt(process.env.REDIS_PORT || '6379'),
          password: process.env.REDIS_PASSWORD
        },
        concurrency: 3
      }
    )

    this.setupEventListeners()
  }

  /**
   * 处理记忆压缩任务
   */
  private async processMemoryCompression(data: MemoryJobData) {
    console.log(`Processing memory compression for entity ${data.entityId}`)

    let result

    switch (data.compressionType) {
      case 'working':
        result = await memoryManager.compressWorkingMemories(data.entityId)
        console.log(`Working memory compressed: ${JSON.stringify(result)}`)
        break

      case 'episodic':
        result = await memoryManager.compressEpisodicMemories(data.entityId)
        console.log(`Episodic memory compressed: ${JSON.stringify(result)}`)
        break

      case 'semantic':
        // 语义记忆不压缩，只做清理
        result = { compressed: 0, promoted: 0, deleted: 0 }
        break

      default:
        // 完整压缩
        result = await memoryManager.performFullCompression(data.entityId)
        console.log(`Full memory compression: ${JSON.stringify(result.total)}`)
    }

    console.log(`Memory compression completed for entity ${data.entityId}`)
    return result
  }

  /**
   * 设置事件监听器
   */
  private setupEventListeners() {
    this.worker.on('completed', job => {
      console.log(`Memory compression job ${job.id} completed`)
    })

    this.worker.on('failed', (job, err) => {
      console.error(`Memory compression job ${job?.id} failed:`, err)
    })

    this.worker.on('error', err => {
      console.error('Memory worker error:', err)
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
export const memoryWorker = new MemoryWorker()
