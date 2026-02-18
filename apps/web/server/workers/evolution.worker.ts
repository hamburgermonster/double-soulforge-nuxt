import { Worker } from 'bullmq'
import { evolutionQueue } from '../queue/client'
import { entityRepository, eventRepository } from '../database'
import { agentRuntime } from '../services/agent-runtime.service'
import { memoryManager } from '../services/memory-manager.service'
import { contentGenService } from '../services/content-gen.service'
import { timeEngine } from '../services/time-engine.service'
import type { EvolutionJobData } from '../queue'

/**
 * 生命体进化 Worker
 * 处理生命体的自主进化任务
 */
export class EvolutionWorker {
  private worker: Worker

  constructor() {
    this.worker = new Worker(
      'evolution',
      async job => {
        const data = job.data as EvolutionJobData

        try {
          await this.processEvolution(data)
          return { success: true, entityId: data.entityId }
        } catch (error) {
          console.error('Evolution job failed:', error)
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
   * 处理进化任务
   */
  private async processEvolution(data: EvolutionJobData) {
    console.log(`Processing evolution for entity ${data.entityId}`)

    // 获取生命体信息
    const entity = await entityRepository.findById(data.entityId)
    if (!entity) {
      throw new Error(`Entity ${data.entityId} not found`)
    }

    // 获取上下文信息
    const [recentEvents, relationships, memories] = await Promise.all([
      eventRepository.getRecent(data.entityId, 10),
      entityRepository.findWithRelationships(data.entityId).then(e => e?.relationships || []),
      memoryManager.getRecentMemories(data.entityId, 20)
    ])

    const goals = (entity.goals as any[]) || []

    // Agent 做出决策
    const decision = await agentRuntime.makeDecision({
      entity,
      recentEvents,
      relationships,
      memories,
      currentGoals: goals,
      virtualTime: data.virtualTime
    })

    console.log(`Decision made: ${decision.action} (confidence: ${decision.confidence}%)`)

    // 执行决策，生成事件
    const eventData = await agentRuntime.executeDecision(decision, {
      entity,
      recentEvents,
      relationships,
      memories,
      currentGoals: goals,
      virtualTime: data.virtualTime
    })

    // 创建事件
    const event = await eventRepository.create({
      entity: { connect: { id: data.entityId } },
      type: eventData.eventType,
      title: eventData.title,
      description: eventData.description,
      participants: [data.entityId],
      impact: eventData.impact,
      timestamp: new Date(),
      virtualTime: data.virtualTime
    })

    console.log(`Event created: ${event.title}`)

    // 创建记忆
    const memoryImportance = memoryManager.calculateMemoryImportance({
      emotionalIntensity: Math.abs(decision.emotionalState.mood),
      novelty: decision.confidence,
      goalRelevance: 50,
      socialImpact: eventData.eventType === 'social' ? 70 : 30
    })

    await memoryManager.createMemory({
      entityId: data.entityId,
      content: `${eventData.title}：${eventData.description}`,
      importance: memoryImportance,
      emotionalValence: decision.emotionalState.mood,
      virtualTime: data.virtualTime
    })

    // 更新性格参数
    if (eventData.impact.personalityChange) {
      const currentPersonality = entity.personality as any
      const updatedPersonality = agentRuntime.updatePersonality(
        currentPersonality,
        eventData.impact.personalityChange
      )
      await entityRepository.updatePersonality(data.entityId, updatedPersonality)
    }

    // 更新目标进度
    const updatedGoals = goals.map(goal => ({
      ...goal,
      progress: agentRuntime.evaluateGoalProgress(goal, [event, ...recentEvents])
    }))
    await entityRepository.updateGoals(data.entityId, updatedGoals)

    // 生成日记（异步，不阻塞）
    contentGenService
      .generateDiary(entity, [event, ...recentEvents], memories)
      .then(diary => {
        console.log(`Diary generated for ${entity.name}`)
      })
      .catch(err => {
        console.error('Failed to generate diary:', err)
      })

    console.log(`Evolution completed for entity ${data.entityId}`)
  }

  /**
   * 设置事件监听器
   */
  private setupEventListeners() {
    this.worker.on('completed', job => {
      console.log(`Evolution job ${job.id} completed`)
    })

    this.worker.on('failed', (job, err) => {
      console.error(`Evolution job ${job?.id} failed:`, err)
    })

    this.worker.on('error', err => {
      console.error('Evolution worker error:', err)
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
export const evolutionWorker = new EvolutionWorker()
