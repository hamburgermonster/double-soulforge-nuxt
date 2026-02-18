import type { Event, Prisma } from '@prisma/client'
import {
  BaseRepository,
  type PaginationParams,
  getPaginationOffset,
  paginate,
  type PaginatedResult
} from './base.repository'
import prisma from '../client'

/**
 * Event Repository
 * 处理事件相关的数据操作
 */
export class EventRepository extends BaseRepository<Event> {
  constructor() {
    super(prisma)
  }

  /**
   * 根据 ID 查找事件
   */
  async findById(id: string): Promise<Event | null> {
    return await this.prisma.event.findUnique({
      where: { id }
    })
  }

  /**
   * 根据生命体 ID 查找事件列表
   */
  async findByEntityId(
    entityId: string,
    pagination?: PaginationParams
  ): Promise<PaginatedResult<Event>> {
    const { skip, take } = getPaginationOffset(pagination?.page, pagination?.pageSize)

    const [items, total] = await Promise.all([
      this.prisma.event.findMany({
        where: { entityId },
        skip,
        take,
        orderBy: pagination?.orderBy || { timestamp: 'desc' }
      }),
      this.prisma.event.count({ where: { entityId } })
    ])

    return paginate(items, total, pagination?.page, pagination?.pageSize)
  }

  /**
   * 根据事件类型查找
   */
  async findByType(type: string, pagination?: PaginationParams): Promise<PaginatedResult<Event>> {
    const { skip, take } = getPaginationOffset(pagination?.page, pagination?.pageSize)

    const [items, total] = await Promise.all([
      this.prisma.event.findMany({
        where: { type },
        skip,
        take,
        orderBy: pagination?.orderBy || { timestamp: 'desc' }
      }),
      this.prisma.event.count({ where: { type } })
    ])

    return paginate(items, total, pagination?.page, pagination?.pageSize)
  }

  /**
   * 根据时间范围查找事件
   */
  async findByTimeRange(
    entityId: string,
    startTime: Date,
    endTime: Date,
    pagination?: PaginationParams
  ): Promise<PaginatedResult<Event>> {
    const { skip, take } = getPaginationOffset(pagination?.page, pagination?.pageSize)

    const [items, total] = await Promise.all([
      this.prisma.event.findMany({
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
      this.prisma.event.count({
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
   * 根据虚拟时间范围查找事件
   */
  async findByVirtualTimeRange(
    entityId: string,
    startTime: Date,
    endTime: Date,
    pagination?: PaginationParams
  ): Promise<PaginatedResult<Event>> {
    const { skip, take } = getPaginationOffset(pagination?.page, pagination?.pageSize)

    const [items, total] = await Promise.all([
      this.prisma.event.findMany({
        where: {
          entityId,
          virtualTime: {
            gte: startTime,
            lte: endTime
          }
        },
        skip,
        take,
        orderBy: { virtualTime: 'desc' }
      }),
      this.prisma.event.count({
        where: {
          entityId,
          virtualTime: {
            gte: startTime,
            lte: endTime
          }
        }
      })
    ])

    return paginate(items, total, pagination?.page, pagination?.pageSize)
  }

  /**
   * 查找多个事件
   */
  async findMany(params?: {
    where?: Prisma.EventWhereInput
    orderBy?: Prisma.EventOrderByWithRelationInput
    skip?: number
    take?: number
  }): Promise<Event[]> {
    return await this.prisma.event.findMany(params)
  }

  /**
   * 创建事件
   */
  async create(data: Prisma.EventCreateInput): Promise<Event> {
    return await this.prisma.event.create({
      data
    })
  }

  /**
   * 更新事件
   */
  async update(id: string, data: Prisma.EventUpdateInput): Promise<Event> {
    return await this.prisma.event.update({
      where: { id },
      data
    })
  }

  /**
   * 删除事件
   */
  async delete(id: string): Promise<Event> {
    return await this.prisma.event.delete({
      where: { id }
    })
  }

  /**
   * 统计事件数量
   */
  async count(params?: { where?: Prisma.EventWhereInput }): Promise<number> {
    return await this.prisma.event.count(params)
  }

  /**
   * 批量创建事件
   */
  async createMany(data: Prisma.EventCreateManyInput[]): Promise<{ count: number }> {
    return await this.prisma.event.createMany({
      data,
      skipDuplicates: true
    })
  }

  /**
   * 批量删除事件
   */
  async deleteMany(ids: string[]): Promise<{ count: number }> {
    return await this.prisma.event.deleteMany({
      where: { id: { in: ids } }
    })
  }

  /**
   * 获取最近的事件
   */
  async getRecent(entityId: string, limit: number = 10): Promise<Event[]> {
    return await this.prisma.event.findMany({
      where: { entityId },
      take: limit,
      orderBy: { timestamp: 'desc' }
    })
  }

  /**
   * 按类型统计事件
   */
  async countByType(entityId: string): Promise<Record<string, number>> {
    const events = await this.prisma.event.groupBy({
      by: ['type'],
      where: { entityId },
      _count: true
    })

    return events.reduce(
      (acc, item) => {
        acc[item.type] = item._count
        return acc
      },
      {} as Record<string, number>
    )
  }

  /**
   * 获取事件时间轴
   */
  async getTimeline(entityId: string, limit: number = 50): Promise<Event[]> {
    return await this.prisma.event.findMany({
      where: { entityId },
      take: limit,
      orderBy: { virtualTime: 'asc' }
    })
  }

  /**
   * 搜索事件
   */
  async search(
    entityId: string,
    query: string,
    pagination?: PaginationParams
  ): Promise<PaginatedResult<Event>> {
    const { skip, take } = getPaginationOffset(pagination?.page, pagination?.pageSize)

    const [items, total] = await Promise.all([
      this.prisma.event.findMany({
        where: {
          entityId,
          OR: [
            { title: { contains: query, mode: 'insensitive' } },
            { description: { contains: query, mode: 'insensitive' } }
          ]
        },
        skip,
        take,
        orderBy: { timestamp: 'desc' }
      }),
      this.prisma.event.count({
        where: {
          entityId,
          OR: [
            { title: { contains: query, mode: 'insensitive' } },
            { description: { contains: query, mode: 'insensitive' } }
          ]
        }
      })
    ])

    return paginate(items, total, pagination?.page, pagination?.pageSize)
  }
}

// 导出单例
export const eventRepository = new EventRepository()
