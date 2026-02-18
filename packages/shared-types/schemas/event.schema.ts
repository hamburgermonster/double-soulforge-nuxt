import { z } from 'zod'

/**
 * 事件影响 Schema
 */
export const EventImpactSchema = z.object({
  personalityChange: z.record(z.number()).optional(),
  moodChange: z.number().min(-100).max(100).optional(),
  relationshipChanges: z
    .array(
      z.object({
        targetId: z.string().cuid(),
        change: z.number().min(-100).max(100)
      })
    )
    .optional()
})

/**
 * 事件创建 Schema
 */
export const CreateEventSchema = z.object({
  entityId: z.string().cuid(),
  type: z.enum(['social', 'learning', 'conflict', 'achievement', 'random']),
  title: z.string().min(1).max(200),
  description: z.string().min(1).max(2000),
  participants: z.array(z.string().cuid()),
  impact: EventImpactSchema,
  virtualTime: z.date(),
  metadata: z.record(z.any()).optional()
})

/**
 * 事件查询 Schema
 */
export const QueryEventSchema = z.object({
  entityId: z.string().cuid().optional(),
  type: z.enum(['social', 'learning', 'conflict', 'achievement', 'random']).optional(),
  startTime: z.date().optional(),
  endTime: z.date().optional(),
  page: z.number().int().positive().optional(),
  pageSize: z.number().int().positive().max(100).optional()
})

// 导出类型
export type EventImpact = z.infer<typeof EventImpactSchema>
export type CreateEventInput = z.infer<typeof CreateEventSchema>
export type QueryEventInput = z.infer<typeof QueryEventSchema>
