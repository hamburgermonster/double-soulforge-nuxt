import { reportQueue } from '../client'

/**
 * 报告生成任务数据
 */
export interface ReportJobData {
  entityId: string
  userId: string
  reportType: 'daily' | 'weekly' | 'monthly' | 'yearly'
  startDate: Date
  endDate: Date
}

/**
 * 报告生成队列服务
 */
export class ReportQueueService {
  /**
   * 添加报告生成任务
   */
  async addReportJob(data: ReportJobData, delay?: number) {
    return await reportQueue.add('generate-report', data, {
      delay,
      jobId: `report-${data.entityId}-${data.reportType}-${Date.now()}`
    })
  }

  /**
   * 添加定时日报生成（每天晚上 23:00）
   */
  async addScheduledDailyReport(entityId: string, userId: string) {
    return await reportQueue.add(
      'generate-report',
      {
        entityId,
        userId,
        reportType: 'daily',
        startDate: new Date(),
        endDate: new Date()
      } as ReportJobData,
      {
        repeat: {
          pattern: '0 23 * * *' // 每天 23:00
        },
        jobId: `scheduled-daily-report-${entityId}`
      }
    )
  }

  /**
   * 添加定时周报生成（每周日晚上 23:00）
   */
  async addScheduledWeeklyReport(entityId: string, userId: string) {
    return await reportQueue.add(
      'generate-report',
      {
        entityId,
        userId,
        reportType: 'weekly',
        startDate: new Date(),
        endDate: new Date()
      } as ReportJobData,
      {
        repeat: {
          pattern: '0 23 * * 0' // 每周日 23:00
        },
        jobId: `scheduled-weekly-report-${entityId}`
      }
    )
  }

  /**
   * 批量添加报告生成任务
   */
  async addBulkReportJobs(jobs: Array<{ data: ReportJobData; delay?: number }>) {
    return await reportQueue.addBulk(
      jobs.map((job, index) => ({
        name: 'generate-report',
        data: job.data,
        opts: {
          delay: job.delay,
          jobId: `report-${job.data.entityId}-${Date.now()}-${index}`
        }
      }))
    )
  }

  /**
   * 取消报告任务
   */
  async cancelReportJob(jobId: string) {
    const job = await reportQueue.getJob(jobId)
    if (job) {
      await job.remove()
    }
  }

  /**
   * 获取队列统计信息
   */
  async getQueueStats() {
    const [waiting, active, completed, failed] = await Promise.all([
      reportQueue.getWaitingCount(),
      reportQueue.getActiveCount(),
      reportQueue.getCompletedCount(),
      reportQueue.getFailedCount()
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
export const reportQueueService = new ReportQueueService()
