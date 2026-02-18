import type { Memory, Prisma } from '@prisma/client'
import {
  BaseRepository,
  type PaginationParams,
  getPaginationOffset,
  paginate,
  type PaginatedResult
} from './base.repository'
import prisma from '../client'

/**
 * Memory Repository
 * 处理记忆相关的数据操作
 */
export class MemoryRepository extends BaseRepository<Memory> {
  constructor() {
    super(prisma)
  }

  /**
   * 根据 ID 查找记忆
   */
  async findById(id: string): Promise<Memory | null> {
    return await this.prisma.memory.findUnique({
      where: { id }
    })
  }

  /**
   * 根据生命体 ID 查找记忆列表
   */
  async findByEntityId(
    entityId: string,
    pagination?: PaginationParams
  ): Promise<PaginatedResult<Memory>> {
    const { skip, take } = getPaginationOffset(pagination?.page, pagination?.pageSize)

    const [items, total] = await Promise.all([
      this.prisma.memory.findMany({
        where: { entityId },
        skip,
        take,
        orderBy: pagination?.orderBy || { importance: 'desc' }
      }),
      this.prisma.memory.count({ where: { entityId } })
    ])

    return paginate(items, total, pagination?.page, pagination?.pageSize)
  }

  /**
   * 根据记忆类型查找
   */
  async findByType(
    entityId: string,
    type: string,
    pagination?: PaginationParams
  ): Promise<PaginatedResult<Memory>> {
    const { skip, take } = getPaginationOffset(pagination?.page, pagination?.pageSize)

    const [items, total] = await Promise.all([
      this.prisma.memory.findMany({
        where: { entityId, type },
        skip,
        take,
        orderBy: { importance: 'desc' }
      }),
      this.prisma.memory.count({ where: { entityId, type } })
    ])

    return paginate(items, total, pagination?.page, pagination?.pageSize)
  }

  /**
   * 根据重要性范围查找记忆
   */
  async findByImportanceRange(
    entityId: string,
    minImportance: number,
    maxImportance: number
  ): Promise<Memory[]> {
    return await this.prisma.memory.findMany({
      where: {
        entityId,
        importance: {
          gte: minImportance,
          lte: maxImportance
        }
      },
      orderBy: { importance: 'desc' }
    })
  }

  /**
   * 根据情感价值范围查找记忆
   */
  async findByEmotionalValenceRange(
    entityId: string,
    minValence: number,
    maxValence: number
  ): Promise<Memory[]> {
    return await this.prisma.memory.findMany({
      where: {
        entityId,
        emotionalValence: {
          gte: minValence,
          lte: maxValence
        }
      },
      orderBy: { emotionalValence: 'desc' }
    })
  }

  /**
   * 根据时间范围查找记忆
   */
  async findByTimeRange(
    entityId: string,
    startTime: Date,
    endTime: Date,
    pagination?: PaginationParams
  ): Promise<PaginatedResult<Memory>> {
    const { skip, take } = getPaginationOffset(pagination?.page, pagination?.pageSize)

    const [items, total] = await Promise.all([
      this.prisma.memory.findMany({
        where: {
          entityId,
          timestamp: {
            gte: startTime,
            lte: endTime
          }
        },
        skip,
        take,
        orderBy: { timestamp: 'desc' }
      }),
      this.prisma.memory.count({
        where: {
          entityId,
          timestamp: {
            gte: startTime,
            lte: endTime
          }
        }
      })
    ])

    return paginate(items, total, pagination?.page, pagination?.pageSize)
  }

  /**
   * 查找多个记忆
   */
  async findMany(params?: {
    where?: Prisma.MemoryWhereInput
    orderBy?: Prisma.MemoryOrderByWithRelationInput
    skip?: number
    take?: number
  }): Promise<Memory[]> {
    return await this.prisma.memory.findMany(params)
  }

  /**
   * 创建记忆
   */
  async create(data: Prisma.MemoryCreateInput): Promise<Memory> {
    return await this.prisma.memory.create({
      data
    })
  }

  /**
   * 更新记忆
   */
  async update(id: string, data: Prisma.MemoryUpdateInput): Promise<Memory> {
    return await this.prisma.memory.update({
      where: { id },
      data
    })
  }

  /**
   * 更新记忆重要性
   */
  async updateImportance(id: string, importance: number): Promise<Memory> {
    return await this.prisma.memory.update({
      where: { id },
      data: { importance }
    })
  }

  /**
   * 删除记忆
   */
  async delete(id: string): Promise<Memory> {
    return await this.prisma.memory.delete({
      where: { id }
    })
  }

  /**
   * 统计记忆数量
   */
  async count(params?: { where?: Prisma.MemoryWhereInput }): Promise<number> {
    return await this.prisma.memory.count(params)
  }

  /**
   * 批量创建记忆
   */
  async createMany(data: Prisma.MemoryCreateManyInput[]): Promise<{ count: number }> {
    return await this.prisma.memory.createMany({
      data,
      skipDuplicates: true
    })
  }

  /**
   * 批量删除记忆
   */
  async deleteMany(ids: string[]): Promise<{ count: number }> {
    return await this.prisma.memory.deleteMany({
      where: { id: { in: ids } }
    })
  }

  /**
   * 获取最重要的记忆
   */
  async getMostImportant(entityId: string, limit: number = 10): Promise<Memory[]> {
    return await this.prisma.memory.findMany({
      where: { entityId },
      take: limit,
      orderBy: { importance: 'desc' }
    })
  }

  /**
   * 获取最近的记忆
   */
  async getRecent(entityId: string, limit: number = 20): Promise<Memory[]> {
    return await this.prisma.memory.findMany({
      where: { entityId },
      take: limit,
      orderBy: { timestamp: 'desc' }
    })
  }

  /**
   * 按类型统计记忆
   */
  async countByType(entityId: string): Promise<Record<string, number>> {
    const memories = await this.prisma.memory.groupBy({
      by: ['type'],
      where: { entityId },
      _count: true
    })

    return memories.reduce(
      (acc, item) => {
        acc[item.type] = item._count
        return acc
      },
      {} as Record<string, number>
    )
  }

  /**
   * 获取正面记忆
   */
  async getPositiveMemories(entityId: string, limit: number = 10): Promise<Memory[]> {
    return await this.prisma.memory.findMany({
      where: {
        entityId,
        emotionalValence: { gt: 0 }
      },
      take: limit,
      orderBy: { emotionalValence: 'desc' }
    })
  }

  /**
   * 获取负面记忆
   */
  async getNegativeMemories(entityId: string, limit: number = 10): Promise<Memory[]> {
    return await this.prisma.memory.findMany({
      where: {
        entityId,
        emotionalValence: { lt: 0 }
      },
      take: limit,
      orderBy: { emotionalValence: 'asc' }
    })
  }

  /**
   * 搜索记忆
   */
  async search(
    entityId: string,
    query: string,
    pagination?: PaginationParams
  ): Promise<PaginatedResult<Memory>> {
    const { skip, take } = getPaginationOffset(pagination?.page, pagination?.pageSize)

    const [items, total] = await Promise.all([
      this.prisma.memory.findMany({
        where: {
          entityId,
          content: { contains: query, mode: 'insensitive' }
        },
        skip,
        take,
        orderBy: { importance: 'desc' }
      }),
      this.prisma.memory.count({
        where: {
          entityId,
          content: { contains: query, mode: 'insensitive' }
        }
      })
    ])

    return paginate(items, total, pagination?.page, pagination?.pageSize)
  }

  /**
   * 压缩旧记忆（降低重要性）
   */
  async compressOldMemories(
    entityId: string,
    daysOld: number,
    decayFactor: number = 0.9
  ): Promise<number> {
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - daysOld)

    const oldMemories = await this.prisma.memory.findMany({
      where: {
        entityId,
        timestamp: { lt: cutoffDate },
        type: 'working' // 只压缩工作记忆
      }
    })

    let updated = 0
    for (const memory of oldMemories) {
      const newImportance = Math.floor(memory.importance * decayFactor)
      if (newImportance > 0) {
        await this.updateImportance(memory.id, newImportance)
        updated++
      } else {
        // 重要性降为 0 的记忆可以删除
        await this.delete(memory.id)
      }
    }

    return updated
  }
}

// 导出单例
export const memoryRepository = new MemoryRepository()
