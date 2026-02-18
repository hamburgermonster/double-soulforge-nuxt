import type { Relationship, Prisma } from '@prisma/client'
import {
  BaseRepository,
  type PaginationParams,
  getPaginationOffset,
  paginate,
  type PaginatedResult
} from './base.repository'
import prisma from '../client'

/**
 * Relationship Repository
 * 处理关系相关的数据操作
 */
export class RelationshipRepository extends BaseRepository<Relationship> {
  constructor() {
    super(prisma)
  }

  /**
   * 根据 ID 查找关系
   */
  async findById(id: string): Promise<Relationship | null> {
    return await this.prisma.relationship.findUnique({
      where: { id }
    })
  }

  /**
   * 根据生命体 ID 查找所有关系
   */
  async findByEntityId(
    entityId: string,
    pagination?: PaginationParams
  ): Promise<PaginatedResult<Relationship>> {
    const { skip, take } = getPaginationOffset(pagination?.page, pagination?.pageSize)

    const [items, total] = await Promise.all([
      this.prisma.relationship.findMany({
        where: { entityId },
        skip,
        take,
        orderBy: pagination?.orderBy || { strength: 'desc' },
        include: {
          target: true
        }
      }),
      this.prisma.relationship.count({ where: { entityId } })
    ])

    return paginate(items, total, pagination?.page, pagination?.pageSize)
  }

  /**
   * 查找两个生命体之间的关系
   */
  async findBetween(entityId: string, targetId: string): Promise<Relationship | null> {
    return await this.prisma.relationship.findUnique({
      where: {
        entityId_targetId: {
          entityId,
          targetId
        }
      }
    })
  }

  /**
   * 根据关系类型查找
   */
  async findByType(entityId: string, type: string): Promise<Relationship[]> {
    return await this.prisma.relationship.findMany({
      where: {
        entityId,
        type
      },
      include: {
        target: true
      },
      orderBy: { strength: 'desc' }
    })
  }

  /**
   * 根据关系强度范围查找
   */
  async findByStrengthRange(
    entityId: string,
    minStrength: number,
    maxStrength: number
  ): Promise<Relationship[]> {
    return await this.prisma.relationship.findMany({
      where: {
        entityId,
        strength: {
          gte: minStrength,
          lte: maxStrength
        }
      },
      include: {
        target: true
      },
      orderBy: { strength: 'desc' }
    })
  }

  /**
   * 查找多个关系
   */
  async findMany(params?: {
    where?: Prisma.RelationshipWhereInput
    orderBy?: Prisma.RelationshipOrderByWithRelationInput
    skip?: number
    take?: number
  }): Promise<Relationship[]> {
    return await this.prisma.relationship.findMany(params)
  }

  /**
   * 创建关系
   */
  async create(data: Prisma.RelationshipCreateInput): Promise<Relationship> {
    return await this.prisma.relationship.create({
      data
    })
  }

  /**
   * 更新关系
   */
  async update(id: string, data: Prisma.RelationshipUpdateInput): Promise<Relationship> {
    return await this.prisma.relationship.update({
      where: { id },
      data
    })
  }

  /**
   * 更新关系强度
   */
  async updateStrength(id: string, strength: number): Promise<Relationship> {
    return await this.prisma.relationship.update({
      where: { id },
      data: { strength }
    })
  }

  /**
   * 增加关系强度
   */
  async incrementStrength(id: string, amount: number): Promise<Relationship> {
    const relationship = await this.findById(id)
    if (!relationship) throw new Error('Relationship not found')

    const newStrength = Math.min(100, relationship.strength + amount)
    return await this.updateStrength(id, newStrength)
  }

  /**
   * 减少关系强度
   */
  async decrementStrength(id: string, amount: number): Promise<Relationship> {
    const relationship = await this.findById(id)
    if (!relationship) throw new Error('Relationship not found')

    const newStrength = Math.max(0, relationship.strength - amount)
    return await this.updateStrength(id, newStrength)
  }

  /**
   * 更新关系类型
   */
  async updateType(id: string, type: string): Promise<Relationship> {
    return await this.prisma.relationship.update({
      where: { id },
      data: { type }
    })
  }

  /**
   * 删除关系
   */
  async delete(id: string): Promise<Relationship> {
    return await this.prisma.relationship.delete({
      where: { id }
    })
  }

  /**
   * 统计关系数量
   */
  async count(params?: { where?: Prisma.RelationshipWhereInput }): Promise<number> {
    return await this.prisma.relationship.count(params)
  }

  /**
   * 批量创建关系
   */
  async createMany(data: Prisma.RelationshipCreateManyInput[]): Promise<{ count: number }> {
    return await this.prisma.relationship.createMany({
      data,
      skipDuplicates: true
    })
  }

  /**
   * 批量删除关系
   */
  async deleteMany(ids: string[]): Promise<{ count: number }> {
    return await this.prisma.relationship.deleteMany({
      where: { id: { in: ids } }
    })
  }

  /**
   * 获取关系网络（包括双向关系）
   */
  async getNetwork(entityId: string) {
    const [outgoing, incoming] = await Promise.all([
      this.prisma.relationship.findMany({
        where: { entityId },
        include: { target: true }
      }),
      this.prisma.relationship.findMany({
        where: { targetId: entityId },
        include: { entity: true }
      })
    ])

    return {
      outgoing,
      incoming,
      all: [...outgoing, ...incoming]
    }
  }

  /**
   * 按类型统计关系
   */
  async countByType(entityId: string): Promise<Record<string, number>> {
    const relationships = await this.prisma.relationship.groupBy({
      by: ['type'],
      where: { entityId },
      _count: true
    })

    return relationships.reduce(
      (acc, item) => {
        acc[item.type] = item._count
        return acc
      },
      {} as Record<string, number>
    )
  }

  /**
   * 获取最强的关系
   */
  async getStrongest(entityId: string, limit: number = 5): Promise<Relationship[]> {
    return await this.prisma.relationship.findMany({
      where: { entityId },
      take: limit,
      orderBy: { strength: 'desc' },
      include: { target: true }
    })
  }

  /**
   * 获取最弱的关系
   */
  async getWeakest(entityId: string, limit: number = 5): Promise<Relationship[]> {
    return await this.prisma.relationship.findMany({
      where: { entityId },
      take: limit,
      orderBy: { strength: 'asc' },
      include: { target: true }
    })
  }

  /**
   * 查找共同关系（两个生命体的共同好友）
   */
  async findCommonRelationships(entityId1: string, entityId2: string): Promise<string[]> {
    const [relationships1, relationships2] = await Promise.all([
      this.prisma.relationship.findMany({
        where: { entityId: entityId1 },
        select: { targetId: true }
      }),
      this.prisma.relationship.findMany({
        where: { entityId: entityId2 },
        select: { targetId: true }
      })
    ])

    const targets1 = new Set(relationships1.map(r => r.targetId))
    const targets2 = new Set(relationships2.map(r => r.targetId))

    return Array.from(targets1).filter(id => targets2.has(id))
  }
}

// 导出单例
export const relationshipRepository = new RelationshipRepository()
