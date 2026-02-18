import type { Memory } from '@prisma/client'
import { memoryRepository } from '../database'
import { memoryVectorService } from '../vector'
import { clamp } from 'shared-utils'

/**
 * 记忆层级
 */
export enum MemoryLayer {
  WORKING = 'working', // 工作记忆 (短期，1-7天)
  EPISODIC = 'episodic', // 情节记忆 (中期，7-30天)
  SEMANTIC = 'semantic' // 语义记忆 (长期，永久)
}

/**
 * 记忆压缩配置
 */
export interface CompressionConfig {
  workingMemoryDays: number // 工作记忆保留天数
  episodicMemoryDays: number // 情节记忆保留天数
  importanceThreshold: number // 重要性阈值
  decayFactor: number // 衰减因子
}

/**
 * 记忆检索结果
 */
export interface MemoryRetrievalResult {
  memory: Memory
  relevance: number
  layer: MemoryLayer
}

/**
 * 记忆管理器
 * 管理三层记忆架构和记忆压缩
 */
export class MemoryManager {
  private config: CompressionConfig

  constructor(config?: Partial<CompressionConfig>) {
    this.config = {
      workingMemoryDays: config?.workingMemoryDays || 7,
      episodicMemoryDays: config?.episodicMemoryDays || 30,
      importanceThreshold: config?.importanceThreshold || 50,
      decayFactor: config?.decayFactor || 0.9
    }
  }

  /**
   * 创建记忆
   */
  async createMemory(data: {
    entityId: string
    content: string
    importance: number
    emotionalValence: number
    virtualTime: Date
    metadata?: any
  }): Promise<Memory> {
    // 根据重要性决定记忆层级
    const type = this.determineMemoryLayer(data.importance)

    // 创建记忆
    const memory = await memoryRepository.create({
      entity: { connect: { id: data.entityId } },
      type,
      content: data.content,
      importance: data.importance,
      emotionalValence: data.emotionalValence,
      timestamp: new Date(),
      virtualTime: data.virtualTime,
      metadata: data.metadata || {}
    })

    // 存储向量
    try {
      await memoryVectorService.storeMemory(memory)
    } catch (error) {
      console.error('Failed to store memory vector:', error)
    }

    return memory
  }

  /**
   * 批量创建记忆
   */
  async createBatchMemories(
    memories: Array<{
      entityId: string
      content: string
      importance: number
      emotionalValence: number
      virtualTime: Date
      metadata?: any
    }>
  ): Promise<Memory[]> {
    const createdMemories: Memory[] = []

    for (const data of memories) {
      const memory = await this.createMemory(data)
      createdMemories.push(memory)
    }

    return createdMemories
  }

  /**
   * 根据重要性决定记忆层级
   */
  private determineMemoryLayer(importance: number): MemoryLayer {
    if (importance >= 80) return MemoryLayer.SEMANTIC
    if (importance >= 50) return MemoryLayer.EPISODIC
    return MemoryLayer.WORKING
  }

  /**
   * 检索相关记忆
   */
  async retrieveRelevantMemories(
    entityId: string,
    query: string,
    limit: number = 10
  ): Promise<MemoryRetrievalResult[]> {
    // 使用向量搜索
    const vectorResults = await memoryVectorService.searchSimilarMemories(
      entityId,
      query,
      limit * 2 // 获取更多结果用于过滤
    )

    // 获取完整记忆数据
    const memories = await Promise.all(
      vectorResults.map(async result => {
        const memory = await memoryRepository.findById(result.id)
        return memory
          ? {
              memory,
              relevance: result.score || 0,
              layer: memory.type as MemoryLayer
            }
          : null
      })
    )

    // 过滤并排序
    return memories
      .filter((m): m is MemoryRetrievalResult => m !== null)
      .sort((a, b) => {
        // 优先级：语义记忆 > 情节记忆 > 工作记忆
        const layerPriority = {
          [MemoryLayer.SEMANTIC]: 3,
          [MemoryLayer.EPISODIC]: 2,
          [MemoryLayer.WORKING]: 1
        }

        const priorityDiff = layerPriority[b.layer] - layerPriority[a.layer]
        if (priorityDiff !== 0) return priorityDiff

        // 相同层级按相关性排序
        return b.relevance - a.relevance
      })
      .slice(0, limit)
  }

  /**
   * 获取最重要的记忆
   */
  async getMostImportantMemories(entityId: string, limit: number = 10): Promise<Memory[]> {
    return await memoryRepository.getMostImportant(entityId, limit)
  }

  /**
   * 获取最近的记忆
   */
  async getRecentMemories(entityId: string, limit: number = 20): Promise<Memory[]> {
    return await memoryRepository.getRecent(entityId, limit)
  }

  /**
   * 压缩工作记忆
   */
  async compressWorkingMemories(entityId: string): Promise<{
    compressed: number
    promoted: number
    deleted: number
  }> {
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - this.config.workingMemoryDays)

    // 获取旧的工作记忆
    const oldMemories = await memoryRepository.findMany({
      where: {
        entityId,
        type: MemoryLayer.WORKING,
        timestamp: { lt: cutoffDate }
      }
    })

    let compressed = 0
    let promoted = 0
    let deleted = 0

    for (const memory of oldMemories) {
      // 重要性高的提升到情节记忆
      if (memory.importance >= this.config.importanceThreshold) {
        await memoryRepository.update(memory.id, {
          type: MemoryLayer.EPISODIC
        })
        promoted++
      } else {
        // 降低重要性
        const newImportance = Math.floor(memory.importance * this.config.decayFactor)

        if (newImportance > 10) {
          await memoryRepository.updateImportance(memory.id, newImportance)
          compressed++
        } else {
          // 重要性太低，删除
          await memoryRepository.delete(memory.id)
          await memoryVectorService.deleteMemory(memory.id)
          deleted++
        }
      }
    }

    return { compressed, promoted, deleted }
  }

  /**
   * 压缩情节记忆
   */
  async compressEpisodicMemories(entityId: string): Promise<{
    compressed: number
    promoted: number
    deleted: number
  }> {
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - this.config.episodicMemoryDays)

    const oldMemories = await memoryRepository.findMany({
      where: {
        entityId,
        type: MemoryLayer.EPISODIC,
        timestamp: { lt: cutoffDate }
      }
    })

    let compressed = 0
    let promoted = 0
    let deleted = 0

    for (const memory of oldMemories) {
      // 非常重要的提升到语义记忆
      if (memory.importance >= 80) {
        await memoryRepository.update(memory.id, {
          type: MemoryLayer.SEMANTIC
        })
        promoted++
      } else {
        // 降低重要性
        const newImportance = Math.floor(memory.importance * this.config.decayFactor)

        if (newImportance > 20) {
          await memoryRepository.updateImportance(memory.id, newImportance)
          compressed++
        } else {
          // 重要性太低，删除
          await memoryRepository.delete(memory.id)
          await memoryVectorService.deleteMemory(memory.id)
          deleted++
        }
      }
    }

    return { compressed, promoted, deleted }
  }

  /**
   * 执行完整的记忆压缩
   */
  async performFullCompression(entityId: string): Promise<{
    working: { compressed: number; promoted: number; deleted: number }
    episodic: { compressed: number; promoted: number; deleted: number }
    total: { compressed: number; promoted: number; deleted: number }
  }> {
    const working = await this.compressWorkingMemories(entityId)
    const episodic = await this.compressEpisodicMemories(entityId)

    return {
      working,
      episodic,
      total: {
        compressed: working.compressed + episodic.compressed,
        promoted: working.promoted + episodic.promoted,
        deleted: working.deleted + episodic.deleted
      }
    }
  }

  /**
   * 计算记忆重要性
   */
  calculateMemoryImportance(factors: {
    emotionalIntensity: number // 情感强度 (0-100)
    novelty: number // 新颖性 (0-100)
    goalRelevance: number // 目标相关性 (0-100)
    socialImpact: number // 社交影响 (0-100)
  }): number {
    const weights = {
      emotionalIntensity: 0.3,
      novelty: 0.2,
      goalRelevance: 0.3,
      socialImpact: 0.2
    }

    const importance =
      factors.emotionalIntensity * weights.emotionalIntensity +
      factors.novelty * weights.novelty +
      factors.goalRelevance * weights.goalRelevance +
      factors.socialImpact * weights.socialImpact

    return clamp(Math.round(importance), 0, 100)
  }

  /**
   * 获取记忆统计
   */
  async getMemoryStats(entityId: string): Promise<{
    total: number
    byLayer: Record<MemoryLayer, number>
    averageImportance: number
    emotionalBalance: number
  }> {
    const [total, byType, memories] = await Promise.all([
      memoryRepository.count({ where: { entityId } }),
      memoryRepository.countByType(entityId),
      memoryRepository.findMany({ where: { entityId } })
    ])

    const averageImportance =
      memories.length > 0 ? memories.reduce((sum, m) => sum + m.importance, 0) / memories.length : 0

    const emotionalBalance =
      memories.length > 0
        ? memories.reduce((sum, m) => sum + m.emotionalValence, 0) / memories.length
        : 0

    return {
      total,
      byLayer: {
        [MemoryLayer.WORKING]: byType[MemoryLayer.WORKING] || 0,
        [MemoryLayer.EPISODIC]: byType[MemoryLayer.EPISODIC] || 0,
        [MemoryLayer.SEMANTIC]: byType[MemoryLayer.SEMANTIC] || 0
      },
      averageImportance: Math.round(averageImportance),
      emotionalBalance: Math.round(emotionalBalance)
    }
  }

  /**
   * 搜索记忆
   */
  async searchMemories(
    entityId: string,
    query: string,
    filters?: {
      layer?: MemoryLayer
      minImportance?: number
      emotionalValence?: 'positive' | 'negative' | 'neutral'
    }
  ): Promise<Memory[]> {
    // 先用向量搜索
    const vectorResults = await memoryVectorService.searchSimilarMemories(entityId, query, 50)

    // 获取完整记忆并应用过滤器
    const memories = await Promise.all(vectorResults.map(r => memoryRepository.findById(r.id)))

    return memories
      .filter((m): m is Memory => m !== null)
      .filter(m => {
        if (filters?.layer && m.type !== filters.layer) return false
        if (filters?.minImportance && m.importance < filters.minImportance) return false
        if (filters?.emotionalValence) {
          if (filters.emotionalValence === 'positive' && m.emotionalValence <= 0) return false
          if (filters.emotionalValence === 'negative' && m.emotionalValence >= 0) return false
          if (filters.emotionalValence === 'neutral' && Math.abs(m.emotionalValence) > 10)
            return false
        }
        return true
      })
  }
}

// 导出单例
export const memoryManager = new MemoryManager()
