import { Queue, QueueOptions } from 'bullmq'
import redis from '../cache/client'

// BullMQ 连接配置
const connection = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD
}

/**
 * 队列配置
 */
const queueOptions: QueueOptions = {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 1000
    },
    removeOnComplete: {
      count: 100,
      age: 24 * 3600 // 24 小时
    },
    removeOnFail: {
      count: 1000,
      age: 7 * 24 * 3600 // 7 天
    }
  }
}

/**
 * 生命体进化队列
 */
export const evolutionQueue = new Queue('evolution', queueOptions)

/**
 * 事件生成队列
 */
export const eventQueue = new Queue('event', queueOptions)

/**
 * 记忆压缩队列
 */
export const memoryQueue = new Queue('memory', queueOptions)

/**
 * 报告生成队列
 */
export const reportQueue = new Queue('report', queueOptions)

/**
 * 内容生成队列
 */
export const contentQueue = new Queue('content', queueOptions)

// 队列事件监听
const setupQueueListeners = (queue: Queue, name: string) => {
  queue.on('error', err => {
    console.error(`[${name}] Queue error:`, err)
  })

  queue.on('waiting', jobId => {
    console.log(`[${name}] Job ${jobId} is waiting`)
  })

  queue.on('active', job => {
    console.log(`[${name}] Job ${job.id} is active`)
  })

  queue.on('completed', job => {
    console.log(`[${name}] Job ${job.id} completed`)
  })

  queue.on('failed', (job, err) => {
    console.error(`[${name}] Job ${job?.id} failed:`, err)
  })
}

// 设置所有队列的监听器
setupQueueListeners(evolutionQueue, 'Evolution')
setupQueueListeners(eventQueue, 'Event')
setupQueueListeners(memoryQueue, 'Memory')
setupQueueListeners(reportQueue, 'Report')
setupQueueListeners(contentQueue, 'Content')

// 优雅关闭
process.on('beforeExit', async () => {
  await Promise.all([
    evolutionQueue.close(),
    eventQueue.close(),
    memoryQueue.close(),
    reportQueue.close(),
    contentQueue.close()
  ])
})

export default {
  evolutionQueue,
  eventQueue,
  memoryQueue,
  reportQueue,
  contentQueue
}
