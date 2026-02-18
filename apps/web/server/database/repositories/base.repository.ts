import type { PrismaClient } from '@prisma/client'

/**
 * 基础 Repository 类
 * 提供通用的 CRUD 操作
 */
export abstract class BaseRepository<T> {
  constructor(protected prisma: PrismaClient) {}

  /**
   * 查找单条记录
   */
  abstract findById(id: string): Promise<T | null>

  /**
   * 查找多条记录
   */
  abstract findMany(params?: any): Promise<T[]>

  /**
   * 创建记录
   */
  abstract create(data: any): Promise<T>

  /**
   * 更新记录
   */
  abstract update(id: string, data: any): Promise<T>

  /**
   * 删除记录
   */
  abstract delete(id: string): Promise<T>

  /**
   * 统计记录数
   */
  abstract count(params?: any): Promise<number>

  /**
   * 检查记录是否存在
   */
  async exists(id: string): Promise<boolean> {
    const record = await this.findById(id)
    return record !== null
  }

  /**
   * 批量创建
   */
  abstract createMany(data: any[]): Promise<{ count: number }>

  /**
   * 批量删除
   */
  abstract deleteMany(ids: string[]): Promise<{ count: number }>
}

/**
 * 分页参数
 */
export interface PaginationParams {
  page?: number
  pageSize?: number
  orderBy?: Record<string, 'asc' | 'desc'>
}

/**
 * 分页结果
 */
export interface PaginatedResult<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
  hasMore: boolean
}

/**
 * 分页辅助函数
 */
export function paginate<T>(
  items: T[],
  total: number,
  page: number = 1,
  pageSize: number = 10
): PaginatedResult<T> {
  const totalPages = Math.ceil(total / pageSize)

  return {
    items,
    total,
    page,
    pageSize,
    totalPages,
    hasMore: page < totalPages
  }
}

/**
 * 计算分页偏移量
 */
export function getPaginationOffset(page: number = 1, pageSize: number = 10) {
  return {
    skip: (page - 1) * pageSize,
    take: pageSize
  }
}
