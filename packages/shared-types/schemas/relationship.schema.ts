import { z } from 'zod'

/**
 * 关系创建 Schema
 */
export const CreateRelationshipSchema = z.object({
  entityId: z.string().cuid(),
  targetId: z.string().cuid(),
  type: z.enum(['friend', 'rival', 'mentor', 'mentee', 'stranger']),
  strength: z.number().int().min(0).max(100).default(50),
  history: z
    .array(
      z.object({
        timestamp: z.date(),
        eventId: z.string().cuid(),
        strengthChange: z.number().int()
      })
    )
    .default([])
})

/**
 * 关系更新 Schema
 */
export const UpdateRelationshipSchema = z.object({
  type: z.enum(['friend', 'rival', 'mentor', 'mentee', 'stranger']).optional(),
  strength: z.number().int().min(0).max(100).optional()
})

/**
 * 关系查询 Schema
 */
export const QueryRelationshipSchema = z.object({
  entityId: z.string().cuid(),
  type: z.enum(['friend', 'rival', 'mentor', 'mentee', 'stranger']).optional(),
  minStrength: z.number().int().min(0).max(100).optional(),
  maxStrength: z.number().int().min(0).max(100).optional(),
  page: z.number().int().positive().optional(),
  pageSize: z.number().int().positive().max(100).optional()
})

// 导出类型
export type CreateRelationshipInput = z.infer<typeof CreateRelationshipSchema>
export type UpdateRelationshipInput = z.infer<typeof UpdateRelationshipSchema>
export type QueryRelationshipInput = z.infer<typeof QueryRelationshipSchema>
