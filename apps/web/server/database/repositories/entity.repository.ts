import type { Entity, Prisma } from '@prisma/client'
import {
  BaseRepository,
  type PaginationParams,
  getPaginationOffset,
  paginate,
  type PaginatedResult
} from './base.repository'
import prisma from '../client'

/**
 * Entity Repository
 * 处理生命体相关的数据操作
 */
export class EntityRepository extends BaseRepository<Entity> {
  constructor() {
    super(prisma)
  }

  /**
   * 根据 ID 查找生命体
   */
  async findById(id: string): Promise<Entity | null> {
    return await this.prisma.entity.findUnique({
      where: { id }
    })
  }

  /**
   * 根据用户 ID 查找生命体列表
   */
  async findByUserId(
    userId: string,
    pagination?: PaginationParams
  ): Promise<PaginatedResult<Entity>> {
    const { skip, take } = getPaginationOffset(pagination?.page, pagination?.pageSize)

    const [items, total] = await Promise.all([
      this.prisma.entity.findMany({
        where: { userId },
        skip,
        take,
        orderBy: pagination?.orderBy || { createdAt: 'desc' }
      }),
      this.prisma.entity.count({ where: { userId } })
    ])

    return paginate(items, total, pagination?.page, pagination?.pageSize)
  }

  /**
   * 查找多个生命体
   */
  async findMany(params?: {
    where?: Prisma.EntityWhereInput
    orderBy?: Prisma.EntityOrderByWithRelationInput
    skip?: number
    take?: number
  }): Promise<Entity[]> {
    return await this.prisma.entity.findMany(params)
  }

  /**
   * 根据状态查找生命体
   */
  async findByStatus(
    status: string,
    pagination?: PaginationParams
  ): Promise<PaginatedResult<Entity>> {
    const { skip, take } = getPaginationOffset(pagination?.page, pagination?.pageSize)

    const [items, total] = await Promise.all([
      this.prisma.entity.findMany({
        where: { status },
        skip,
        take,
        orderBy: pagination?.orderBy || { updatedAt: 'desc' }
      }),
      this.prisma.entity.count({ where: { status } })
    ])

    return paginate(items, total, pagination?.page, pagination?.pageSize)
  }

  /**
   * 创建生命体
   */
  async create(data: Prisma.EntityCreateInput): Promise<Entity> {
    return await this.prisma.entity.create({
      data
    })
  }

  /**
   * 更新生命体
   */
  async update(id: string, data: Prisma.EntityUpdateInput): Promise<Entity> {
    return await this.prisma.entity.update({
      where: { id },
      data
    })
  }

  /**
   * 更新生命体性格参数
   */
  async updatePersonality(id: string, personality: any): Promise<Entity> {
    return await this.prisma.entity.update({
      where: { id },
      data: { personality }
    })
  }

  /**
   * 更新生命体目标
   */
  async updateGoals(id: string, goals: any): Promise<Entity> {
    return await this.prisma.entity.update({
      where: { id },
      data: { goals }
    })
  }

  /**
   * 更新生命体状态
   */
  async updateStatus(id: string, status: string): Promise<Entity> {
    return await this.prisma.entity.update({
      where: { id },
      data: { status }
    })
  }

  /**
   * 删除生命体（软删除 - 更新状态为 archived）
   */
  async delete(id: string): Promise<Entity> {
    return await this.prisma.entity.update({
      where: { id },
      data: { status: 'archived' }
    })
  }

  /**
   * 硬删除生命体
   */
  async hardDelete(id: string): Promise<Entity> {
    return await this.prisma.entity.delete({
      where: { id }
    })
  }

  /**
   * 统计生命体数量
   */
  async count(params?: { where?: Prisma.EntityWhereInput }): Promise<number> {
    return await this.prisma.entity.count(params)
  }

  /**
   * 批量创建生命体
   */
  async createMany(data: Prisma.EntityCreateManyInput[]): Promise<{ count: number }> {
    return await this.prisma.entity.createMany({
      data,
      skipDuplicates: true
    })
  }

  /**
   * 批量删除生命体
   */
  async deleteMany(ids: string[]): Promise<{ count: number }> {
    return await this.prisma.entity.updateMany({
      where: { id: { in: ids } },
      data: { status: 'archived' }
    })
  }

  /**
   * 获取生命体及其关系
   */
  async findWithRelationships(id: string) {
    return await this.prisma.entity.findUnique({
      where: { id },
      include: {
        relationships: {
          include: {
            target: true
          }
        },
        targetRels: {
          include: {
            entity: true
          }
        }
      }
    })
  }

  /**
   * 获取生命体及其事件
   */
  async findWithEvents(id: string, limit: number = 10) {
    return await this.prisma.entity.findUnique({
      where: { id },
      include: {
        events: {
          take: limit,
          orderBy: { timestamp: 'desc' }
        }
      }
    })
  }

  /**
   * 获取生命体及其记忆
   */
  async findWithMemories(id: string, limit: number = 20) {
    return await this.prisma.entity.findUnique({
      where: { id },
      include: {
        memories: {
          take: limit,
          orderBy: { importance: 'desc' }
        }
      }
    })
  }

  /**
   * 搜索生命体
   */
  async search(query: string, pagination?: PaginationParams): Promise<PaginatedResult<Entity>> {
    const { skip, take } = getPaginationOffset(pagination?.page, pagination?.pageSize)

    const [items, total] = await Promise.all([
      this.prisma.entity.findMany({
        where: {
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { prototype: { contains: query, mode: 'insensitive' } }
          ]
        },
        skip,
        take,
        orderBy: pagination?.orderBy || { createdAt: 'desc' }
      }),
      this.prisma.entity.count({
        where: {
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { prototype: { contains: query, mode: 'insensitive' } }
          ]
        }
      })
    ])

    return paginate(items, total, pagination?.page, pagination?.pageSize)
  }
}

// 导出单例
export const entityRepository = new EntityRepository()
