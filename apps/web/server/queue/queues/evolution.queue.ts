import { evolutionQueue } from '../client'

/**
 * 生命体进化任务数据
 */
export interface EvolutionJobData {
  entityId: string
  userId: string
  virtualTime: Date
  duration: number // 进化持续时间（虚拟天数）
}

/**
 * 生命体进化队列服务
 */
export class EvolutionQueueService {
  /**
   * 添加进化任务
   */
  async addEvolutionJob(data: EvolutionJobData, delay?: number) {
    return await evolutionQueue.add('evolve', data, {
      delay,
      jobId: `evolution-${data.entityId}-${Date.now()}`
    })
  }

  /**
   * 批量添加进化任务
   */
  async addBulkEvolutionJobs(jobs: Array<{ data: EvolutionJobData; delay?: number }>) {
    return await evolutionQueue.addBulk(
      jobs.map((job, index) => ({
        name: 'evolve',
        data: job.data,
        opts: {
          delay: job.delay,
          jobId: `evolution-${job.data.entityId}-${Date.now()}-${index}`
        }
      }))
    )
  }

  /**
   * 添加定时进化任务
   */
  async addScheduledEvolution(data: EvolutionJobData, cron: string) {
    return await evolutionQueue.add('evolve', data, {
      repeat: {
        pattern: cron
      },
      jobId: `scheduled-evolution-${data.entityId}`
    })
  }

  /**
   * 取消进化任务
   */
  async cancelEvolutionJob(jobId: string) {
    const job = await evolutionQueue.getJob(jobId)
    if (job) {
      await job.remove()
    }
  }

  /**
   * 获取进化任务状态
   */
  async getJobStatus(jobId: string) {
    const job = await evolutionQueue.getJob(jobId)
    if (!job) return null

    return {
      id: job.id,
      name: job.name,
      data: job.data,
      progress: await job.progress(),
      state: await job.getState(),
      attemptsMade: job.attemptsMade,
      finishedOn: job.finishedOn,
      processedOn: job.processedOn
    }
  }

  /**
   * 获取实体的所有进化任务
   */
  async getEntityJobs(entityId: string) {
    const jobs = await evolutionQueue.getJobs(['waiting', 'active', 'delayed'])
    return jobs.filter(job => job.data.entityId === entityId)
  }

  /**
   * 暂停实体的所有进化任务
   */
  async pauseEntityJobs(entityId: string) {
    const jobs = await this.getEntityJobs(entityId)
    await Promise.all(jobs.map(job => job.remove()))
  }

  /**
   * 获取队列统计信息
   */
  async getQueueStats() {
    const [waiting, active, completed, failed, delayed] = await Promise.all([
      evolutionQueue.getWaitingCount(),
      evolutionQueue.getActiveCount(),
      evolutionQueue.getCompletedCount(),
      evolutionQueue.getFailedCount(),
      evolutionQueue.getDelayedCount()
    ])

    return {
      waiting,
      active,
      completed,
      failed,
      delayed,
      total: waiting + active + completed + failed + delayed
    }
  }

  /**
   * 清理已完成的任务
   */
  async cleanCompleted(grace: number = 24 * 3600 * 1000) {
    await evolutionQueue.clean(grace, 100, 'completed')
  }

  /**
   * 清理失败的任务
   */
  async cleanFailed(grace: number = 7 * 24 * 3600 * 1000) {
    await evolutionQueue.clean(grace, 100, 'failed')
  }
}

// 导出单例
export const evolutionQueueService = new EvolutionQueueService()
