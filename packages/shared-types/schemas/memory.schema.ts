import { z } from 'zod'

/**
 * 记忆创建 Schema
 */
export const CreateMemorySchema = z.object({
  entityId: z.string().cuid(),
  type: z.enum(['working', 'episodic', 'semantic']),
  content: z.string().min(1).max(5000),
  importance: z.number().int().min(0).max(100),
  emotionalValence: z.number().int().min(-100).max(100),
  virtualTime: z.date(),
  metadata: z.record(z.any()).optional()
})

/**
 * 记忆更新 Schema
 */
export const UpdateMemorySchema = z.object({
  content: z.string().min(1).max(5000).optional(),
  importance: z.number().int().min(0).max(100).optional(),
  emotionalValence: z.number().int().min(-100).max(100).optional(),
  type: z.enum(['working', 'episodic', 'semantic']).optional()
})

/**
 * 记忆查询 Schema
 */
export const QueryMemorySchema = z.object({
  entityId: z.string().cuid(),
  type: z.enum(['working', 'episodic', 'semantic']).optional(),
  minImportance: z.number().int().min(0).max(100).optional(),
  maxImportance: z.number().int().min(0).max(100).optional(),
  minValence: z.number().int().min(-100).max(100).optional(),
  maxValence: z.number().int().min(-100).max(100).optional(),
  page: z.number().int().positive().optional(),
  pageSize: z.number().int().positive().max(100).optional()
})

// 导出类型
export type CreateMemoryInput = z.infer<typeof CreateMemorySchema>
export type UpdateMemoryInput = z.infer<typeof UpdateMemorySchema>
export type QueryMemoryInput = z.infer<typeof QueryMemorySchema>
