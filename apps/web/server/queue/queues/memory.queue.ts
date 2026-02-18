import { memoryQueue } from '../client'

/**
 * 记忆压缩任务数据
 */
export interface MemoryJobData {
  entityId: string
  compressionType: 'working' | 'episodic' | 'semantic'
  threshold: number
}

/**
 * 记忆压缩队列服务
 */
export class MemoryQueueService {
  /**
   * 添加记忆压缩任务
   */
  async addCompressionJob(data: MemoryJobData, delay?: number) {
    return await memoryQueue.add('compress-memory', data, {
      delay,
      jobId: `memory-${data.entityId}-${data.compressionType}-${Date.now()}`
    })
  }

  /**
   * 添加定时记忆压缩任务（每天凌晨执行）
   */
  async addScheduledCompression(data: MemoryJobData) {
    return await memoryQueue.add('compress-memory', data, {
      repeat: {
        pattern: '0 0 * * *' // 每天凌晨
      },
      jobId: `scheduled-memory-${data.entityId}`
    })
  }

  /**
   * 批量添加记忆压缩任务
   */
  async addBulkCompressionJobs(jobs: Array<{ data: MemoryJobData; delay?: number }>) {
    return await memoryQueue.addBulk(
      jobs.map((job, index) => ({
        name: 'compress-memory',
        data: job.data,
        opts: {
          delay: job.delay,
          jobId: `memory-${job.data.entityId}-${Date.now()}-${index}`
        }
      }))
    )
  }

  /**
   * 获取队列统计信息
   */
  async getQueueStats() {
    const [waiting, active, completed, failed] = await Promise.all([
      memoryQueue.getWaitingCount(),
      memoryQueue.getActiveCount(),
      memoryQueue.getCompletedCount(),
      memoryQueue.getFailedCount()
    ])

    return {
      waiting,
      active,
      completed,
      failed,
      total: waiting + active + completed + failed
    }
  }
}

// 导出单例
export const memoryQueueService = new MemoryQueueService()
