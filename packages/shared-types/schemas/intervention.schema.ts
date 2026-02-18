import { z } from 'zod'

/**
 * 用户干预创建 Schema
 */
export const CreateInterventionSchema = z.object({
  userId: z.string().cuid(),
  entityId: z.string().cuid(),
  type: z.enum(['knowledge', 'personality', 'recall']),
  content: z.string().min(1).max(2000),
  cost: z.number().int().positive().default(1)
})

/**
 * 用户干预查询 Schema
 */
export const QueryInterventionSchema = z.object({
  userId: z.string().cuid().optional(),
  entityId: z.string().cuid().optional(),
  type: z.enum(['knowledge', 'personality', 'recall']).optional(),
  startTime: z.date().optional(),
  endTime: z.date().optional(),
  page: z.number().int().positive().optional(),
  pageSize: z.number().int().positive().max(100).optional()
})

// 导出类型
export type CreateInterventionInput = z.infer<typeof CreateInterventionSchema>
export type QueryInterventionInput = z.infer<typeof QueryInterventionSchema>
