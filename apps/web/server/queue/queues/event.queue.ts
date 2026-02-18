import { eventQueue } from '../client'

/**
 * 事件生成任务数据
 */
export interface EventJobData {
  entityId: string
  eventType: string
  virtualTime: Date
  context?: Record<string, any>
}

/**
 * 事件生成队列服务
 */
export class EventQueueService {
  /**
   * 添加事件生成任务
   */
  async addEventJob(data: EventJobData, delay?: number) {
    return await eventQueue.add('generate-event', data, {
      delay,
      jobId: `event-${data.entityId}-${data.eventType}-${Date.now()}`
    })
  }

  /**
   * 批量添加事件生成任务
   */
  async addBulkEventJobs(jobs: Array<{ data: EventJobData; delay?: number }>) {
    return await eventQueue.addBulk(
      jobs.map((job, index) => ({
        name: 'generate-event',
        data: job.data,
        opts: {
          delay: job.delay,
          jobId: `event-${job.data.entityId}-${Date.now()}-${index}`
        }
      }))
    )
  }

  /**
   * 添加定时事件生成任务
   */
  async addScheduledEvent(data: EventJobData, cron: string) {
    return await eventQueue.add('generate-event', data, {
      repeat: {
        pattern: cron
      },
      jobId: `scheduled-event-${data.entityId}-${data.eventType}`
    })
  }

  /**
   * 取消事件任务
   */
  async cancelEventJob(jobId: string) {
    const job = await eventQueue.getJob(jobId)
    if (job) {
      await job.remove()
    }
  }

  /**
   * 获取队列统计信息
   */
  async getQueueStats() {
    const [waiting, active, completed, failed] = await Promise.all([
      eventQueue.getWaitingCount(),
      eventQueue.getActiveCount(),
      eventQueue.getCompletedCount(),
      eventQueue.getFailedCount()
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
export const eventQueueService = new EventQueueService()
