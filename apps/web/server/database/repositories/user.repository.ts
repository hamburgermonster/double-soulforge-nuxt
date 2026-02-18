import type { User, Prisma } from '@prisma/client'
import {
  BaseRepository,
  type PaginationParams,
  getPaginationOffset,
  paginate,
  type PaginatedResult
} from './base.repository'
import prisma from '../client'

/**
 * User Repository
 * 处理用户相关的数据操作
 */
export class UserRepository extends BaseRepository<User> {
  constructor() {
    super(prisma)
  }

  /**
   * 根据 ID 查找用户
   */
  async findById(id: string): Promise<User | null> {
    return await this.prisma.user.findUnique({
      where: { id }
    })
  }

  /**
   * 根据邮箱查找用户
   */
  async findByEmail(email: string): Promise<User | null> {
    return await this.prisma.user.findUnique({
      where: { email }
    })
  }

  /**
   * 根据用户名查找用户
   */
  async findByUsername(username: string): Promise<User | null> {
    return await this.prisma.user.findUnique({
      where: { username }
    })
  }

  /**
   * 查找多个用户
   */
  async findMany(params?: {
    where?: Prisma.UserWhereInput
    orderBy?: Prisma.UserOrderByWithRelationInput
    skip?: number
    take?: number
  }): Promise<User[]> {
    return await this.prisma.user.findMany(params)
  }

  /**
   * 创建用户
   */
  async create(data: Prisma.UserCreateInput): Promise<User> {
    return await this.prisma.user.create({
      data
    })
  }

  /**
   * 更新用户
   */
  async update(id: string, data: Prisma.UserUpdateInput): Promise<User> {
    return await this.prisma.user.update({
      where: { id },
      data
    })
  }

  /**
   * 更新用户头像
   */
  async updateAvatar(id: string, avatar: string): Promise<User> {
    return await this.prisma.user.update({
      where: { id },
      data: { avatar }
    })
  }

  /**
   * 更新用户密码
   */
  async updatePassword(id: string, passwordHash: string): Promise<User> {
    return await this.prisma.user.update({
      where: { id },
      data: { passwordHash }
    })
  }

  /**
   * 删除用户
   */
  async delete(id: string): Promise<User> {
    return await this.prisma.user.delete({
      where: { id }
    })
  }

  /**
   * 统计用户数量
   */
  async count(params?: { where?: Prisma.UserWhereInput }): Promise<number> {
    return await this.prisma.user.count(params)
  }

  /**
   * 批量创建用户
   */
  async createMany(data: Prisma.UserCreateManyInput[]): Promise<{ count: number }> {
    return await this.prisma.user.createMany({
      data,
      skipDuplicates: true
    })
  }

  /**
   * 批量删除用户
   */
  async deleteMany(ids: string[]): Promise<{ count: number }> {
    return await this.prisma.user.deleteMany({
      where: { id: { in: ids } }
    })
  }

  /**
   * 获取用户及其生命体
   */
  async findWithEntities(id: string) {
    return await this.prisma.user.findUnique({
      where: { id },
      include: {
        entities: {
          orderBy: { createdAt: 'desc' }
        }
      }
    })
  }

  /**
   * 获取用户及其干预记录
   */
  async findWithInterventions(id: string, limit: number = 10) {
    return await this.prisma.user.findUnique({
      where: { id },
      include: {
        interventions: {
          take: limit,
          orderBy: { timestamp: 'desc' }
        }
      }
    })
  }

  /**
   * 检查邮箱是否已存在
   */
  async emailExists(email: string): Promise<boolean> {
    const user = await this.findByEmail(email)
    return user !== null
  }

  /**
   * 检查用户名是否已存在
   */
  async usernameExists(username: string): Promise<boolean> {
    const user = await this.findByUsername(username)
    return user !== null
  }

  /**
   * 搜索用户
   */
  async search(query: string, pagination?: PaginationParams): Promise<PaginatedResult<User>> {
    const { skip, take } = getPaginationOffset(pagination?.page, pagination?.pageSize)

    const [items, total] = await Promise.all([
      this.prisma.user.findMany({
        where: {
          OR: [
            { username: { contains: query, mode: 'insensitive' } },
            { email: { contains: query, mode: 'insensitive' } }
          ]
        },
        skip,
        take,
        orderBy: pagination?.orderBy || { createdAt: 'desc' }
      }),
      this.prisma.user.count({
        where: {
          OR: [
            { username: { contains: query, mode: 'insensitive' } },
            { email: { contains: query, mode: 'insensitive' } }
          ]
        }
      })
    ])

    return paginate(items, total, pagination?.page, pagination?.pageSize)
  }

  /**
   * 获取用户统计信息
   */
  async getStats(id: string) {
    const [user, entityCount, interventionCount] = await Promise.all([
      this.findById(id),
      this.prisma.entity.count({ where: { userId: id } }),
      this.prisma.intervention.count({ where: { userId: id } })
    ])

    return {
      user,
      stats: {
        entityCount,
        interventionCount
      }
    }
  }
}

// 导出单例
export const userRepository = new UserRepository()
