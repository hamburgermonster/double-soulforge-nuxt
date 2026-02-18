import type { Intervention, Prisma } from '@prisma/client'
import {
  BaseRepository,
  type PaginationParams,
  getPaginationOffset,
  paginate,
  type PaginatedResult
} from './base.repository'
import prisma from '../client'

/**
 * Intervention Repository
 * 处理用户干预相关的数据操作
 */
export class InterventionRepository extends BaseRepository<Intervention> {
  constructor() {
    super(prisma)
  }

  /**
   * 根据 ID 查找干预记录
   */
  async findById(id: string): Promise<Intervention | null> {
    return await this.prisma.intervention.findUnique({
      where: { id }
    })
  }

  /**
   * 根据用户 ID 查找干预记录
   */
  async findByUserId(
    userId: string,
    pagination?: PaginationParams
  ): Promise<PaginatedResult<Intervention>> {
    const { skip, take } = getPaginationOffset(pagination?.page, pagination?.pageSize)

    const [items, total] = await Promise.all([
      this.prisma.intervention.findMany({
        where: { userId },
        skip,
        take,
        orderBy: pagination?.orderBy || { timestamp: 'desc' },
        include: {
          entity: true
        }
      }),
      this.prisma.intervention.count({ where: { userId } })
    ])

    return paginate(items, total, pagination?.page, pagination?.pageSize)
  }

  /**
   * 根据生命体 ID 查找干预记录
   */
  async findByEntityId(
    entityId: string,
    pagination?: PaginationParams
  ): Promise<PaginatedResult<Intervention>> {
    const { skip, take } = getPaginationOffset(pagination?.page, pagination?.pageSize)

    const [items, total] = await Promise.all([
      this.prisma.intervention.findMany({
        where: { entityId },
        skip,
        take,
        orderBy: pagination?.orderBy || { timestamp: 'desc' },
        include: {
          user: true
        }
      }),
      this.prisma.intervention.count({ where: { entityId } })
    ])

    return paginate(items, total, pagination?.page, pagination?.pageSize)
  }

  /**
   * 根据干预类型查找
   */
  async findByType(
    userId: string,
    type: string,
    pagination?: PaginationParams
  ): Promise<PaginatedResult<Intervention>> {
    const { skip, take } = getPaginationOffset(pagination?.page, pagination?.pageSize)

    const [items, total] = await Promise.all([
      this.prisma.intervention.findMany({
        where: { userId, type },
        skip,
        take,
        orderBy: { timestamp: 'desc' }
      }),
      this.prisma.intervention.count({ where: { userId, type } })
    ])

    return paginate(items, total, pagination?.page, pagination?.pageSize)
  }

  /**
   * 查找多个干预记录
   */
  async findMany(params?: {
    where?: Prisma.InterventionWhereInput
    orderBy?: Prisma.InterventionOrderByWithRelationInput
    skip?: number
    take?: number
  }): Promise<Intervention[]> {
    return await this.prisma.intervention.findMany(params)
  }

  /**
   * 创建干预记录
   */
  async create(data: Prisma.InterventionCreateInput): Promise<Intervention> {
    return await this.prisma.intervention.create({
      data
    })
  }

  /**
   * 更新干预记录
   */
  async update(id: string, data: Prisma.InterventionUpdateInput): Promise<Intervention> {
    return await this.prisma.intervention.update({
      where: { id },
      data
    })
  }

  /**
   * 删除干预记录
   */
  async delete(id: string): Promise<Intervention> {
    return await this.prisma.intervention.delete({
      where: { id }
    })
  }

  /**
   * 统计干预记录数量
   */
  async count(params?: { where?: Prisma.InterventionWhereInput }): Promise<number> {
    return await this.prisma.intervention.count(params)
  }

  /**
   * 批量创建干预记录
   */
  async createMany(data: Prisma.InterventionCreateManyInput[]): Promise<{ count: number }> {
    return await this.prisma.intervention.createMany({
      data,
      skipDuplicates: true
    })
  }

  /**
   * 批量删除干预记录
   */
  async deleteMany(ids: string[]): Promise<{ count: number }> {
    return await this.prisma.intervention.deleteMany({
      where: { id: { in: ids } }
    })
  }

  /**
   * 获取今日干预次数
   */
  async getTodayCount(userId: string): Promise<number> {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    return await this.prisma.intervention.count({
      where: {
        userId,
        timestamp: {
          gte: today
        }
      }
    })
  }

  /**
   * 检查是否达到今日干预上限
   */
  async hasReachedDailyLimit(userId: string, maxInterventions: number = 3): Promise<boolean> {
    const todayCount = await this.getTodayCount(userId)
    return todayCount >= maxInterventions
  }

  /**
   * 按类型统计干预
   */
  async countByType(userId: string): Promise<Record<string, number>> {
    const interventions = await this.prisma.intervention.groupBy({
      by: ['type'],
      where: { userId },
      _count: true
    })

    return interventions.reduce(
      (acc, item) => {
        acc[item.type] = item._count
        return acc
      },
      {} as Record<string, number>
    )
  }

  /**
   * 计算总成本
   */
  async getTotalCost(userId: string): Promise<number> {
    const result = await this.prisma.intervention.aggregate({
      where: { userId },
      _sum: {
        cost: true
      }
    })

    return result._sum.cost || 0
  }

  /**
   * 获取最近的干预记录
   */
  async getRecent(userId: string, limit: number = 10): Promise<Intervention[]> {
    return await this.prisma.intervention.findMany({
      where: { userId },
      take: limit,
      orderBy: { timestamp: 'desc' },
      include: {
        entity: true
      }
    })
  }

  /**
   * 根据时间范围查找干预记录
   */
  async findByTimeRange(
    userId: string,
    startTime: Date,
    endTime: Date,
    pagination?: PaginationParams
  ): Promise<PaginatedResult<Intervention>> {
    const { skip, take } = getPaginationOffset(pagination?.page, pagination?.pageSize)

    const [items, total] = await Promise.all([
      this.prisma.intervention.findMany({
        where: {
          userId,
          timestamp: {
            gte: startTime,
            lte: endTime
          }
        },
        skip,
        take,
        orderBy: { timestamp: 'desc' }
      }),
      this.prisma.intervention.count({
        where: {
          userId,
          timestamp: {
            gte: startTime,
            lte: endTime
          }
        }
      })
    ])

    return paginate(items, total, pagination?.page, pagination?.pageSize)
  }
}

// 导出单例
export const interventionRepository = new InterventionRepository()
