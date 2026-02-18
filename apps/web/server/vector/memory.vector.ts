import { getIndex } from './client'
import { embeddingService } from './embedding.service'
import type { Memory } from '@prisma/client'

/**
 * 记忆向量元数据
 */
export interface MemoryMetadata {
  entityId: string
  memoryId: string
  type: string
  importance: number
  emotionalValence: number
  timestamp: string
  virtualTime: string
  content: string
}

/**
 * 记忆向量操作服务
 */
export class MemoryVectorService {
  private indexName: string

  constructor(indexName?: string) {
    this.indexName = indexName || process.env.ALIBABA_VECTOR_DB_COLLECTION || 'memories'
  }

  /**
   * 存储记忆向量
   */
  async storeMemory(memory: Memory): Promise<void> {
    try {
      const index = getIndex(this.indexName)

      // 生成向量
      const embedding = await embeddingService.generateEmbedding(memory.content)

      // 准备元数据
      const metadata: MemoryMetadata = {
        entityId: memory.entityId,
        memoryId: memory.id,
        type: memory.type,
        importance: memory.importance,
        emotionalValence: memory.emotionalValence,
        timestamp: memory.timestamp.toISOString(),
        virtualTime: memory.virtualTime.toISOString(),
        content: memory.content.substring(0, 1000) // 限制长度
      }

      // 存储向量
      await index.upsert([
        {
          id: memory.id,
          values: embedding,
          metadata
        }
      ])
    } catch (error) {
      console.error('Error storing memory vector:', error)
      throw error
    }
  }

  /**
   * 批量存储记忆向量
   */
  async storeBatchMemories(memories: Memory[]): Promise<void> {
    try {
      const index = getIndex(this.indexName)

      // 批量生成向量
      const contents = memories.map(m => m.content)
      const embeddings = await embeddingService.generateBatchEmbeddings(contents)

      // 准备向量数据
      const vectors = memories.map((memory, i) => ({
        id: memory.id,
        values: embeddings[i],
        metadata: {
          entityId: memory.entityId,
          memoryId: memory.id,
          type: memory.type,
          importance: memory.importance,
          emotionalValence: memory.emotionalValence,
          timestamp: memory.timestamp.toISOString(),
          virtualTime: memory.virtualTime.toISOString(),
          content: memory.content.substring(0, 1000)
        } as MemoryMetadata
      }))

      // 批量存储
      await index.upsert(vectors)
    } catch (error) {
      console.error('Error storing batch memory vectors:', error)
      throw error
    }
  }

  /**
   * 搜索相似记忆
   */
  async searchSimilarMemories(
    entityId: string,
    query: string,
    topK: number = 10,
    filter?: Record<string, any>
  ) {
    try {
      const index = getIndex(this.indexName)

      // 生成查询向量
      const queryEmbedding = await embeddingService.generateEmbedding(query)

      // 构建过滤条件
      const filterCondition = {
        entityId: { $eq: entityId },
        ...filter
      }

      // 搜索
      const results = await index.query({
        vector: queryEmbedding,
        topK,
        filter: filterCondition,
        includeMetadata: true
      })

      return (
        results.matches?.map(match => ({
          id: match.id,
          score: match.score,
          metadata: match.metadata as MemoryMetadata
        })) || []
      )
    } catch (error) {
      console.error('Error searching similar memories:', error)
      return []
    }
  }

  /**
   * 根据重要性搜索记忆
   */
  async searchByImportance(
    entityId: string,
    query: string,
    minImportance: number = 50,
    topK: number = 10
  ) {
    return await this.searchSimilarMemories(entityId, query, topK, {
      importance: { $gte: minImportance }
    })
  }

  /**
   * 根据情感价值搜索记忆
   */
  async searchByEmotionalValence(
    entityId: string,
    query: string,
    minValence: number,
    maxValence: number,
    topK: number = 10
  ) {
    return await this.searchSimilarMemories(entityId, query, topK, {
      emotionalValence: {
        $gte: minValence,
        $lte: maxValence
      }
    })
  }

  /**
   * 根据记忆类型搜索
   */
  async searchByType(entityId: string, query: string, type: string, topK: number = 10) {
    return await this.searchSimilarMemories(entityId, query, topK, {
      type: { $eq: type }
    })
  }

  /**
   * 删除记忆向量
   */
  async deleteMemory(memoryId: string): Promise<void> {
    try {
      const index = getIndex(this.indexName)
      await index.deleteOne(memoryId)
    } catch (error) {
      console.error('Error deleting memory vector:', error)
      throw error
    }
  }

  /**
   * 批量删除记忆向量
   */
  async deleteBatchMemories(memoryIds: string[]): Promise<void> {
    try {
      const index = getIndex(this.indexName)
      await index.deleteMany(memoryIds)
    } catch (error) {
      console.error('Error deleting batch memory vectors:', error)
      throw error
    }
  }

  /**
   * 删除实体的所有记忆向量
   */
  async deleteEntityMemories(entityId: string): Promise<void> {
    try {
      const index = getIndex(this.indexName)
      await index.deleteMany({
        entityId: { $eq: entityId }
      })
    } catch (error) {
      console.error('Error deleting entity memory vectors:', error)
      throw error
    }
  }

  /**
   * 获取索引统计信息
   */
  async getIndexStats() {
    try {
      const index = getIndex(this.indexName)
      const stats = await index.describeIndexStats()
      return stats
    } catch (error) {
      console.error('Error getting index stats:', error)
      return null
    }
  }
}

// 导出单例
export const memoryVectorService = new MemoryVectorService()
