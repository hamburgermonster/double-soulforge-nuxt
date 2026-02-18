import { z } from 'zod'

/**
 * 性格参数 Schema
 */
export const PersonalityParamsSchema = z.object({
  openness: z.number().min(0).max(100),
  conscientiousness: z.number().min(0).max(100),
  extraversion: z.number().min(0).max(100),
  agreeableness: z.number().min(0).max(100),
  neuroticism: z.number().min(0).max(100),
  creativity: z.number().min(0).max(100),
  curiosity: z.number().min(0).max(100),
  empathy: z.number().min(0).max(100)
})

/**
 * 目标 Schema
 */
export const GoalSchema = z.object({
  id: z.string(),
  type: z.enum(['skill', 'relationship', 'achievement', 'exploration']),
  description: z.string().min(1).max(500),
  progress: z.number().min(0).max(100),
  deadline: z.date().optional(),
  completed: z.boolean()
})

/**
 * 生命体创建 Schema
 */
export const CreateEntitySchema = z.object({
  userId: z.string().cuid(),
  name: z.string().min(1).max(50),
  avatar: z.string().url().optional(),
  prototype: z.enum(['explorer', 'creator', 'socialite', 'scholar', 'dreamer']),
  personality: PersonalityParamsSchema,
  goals: z.array(GoalSchema).min(1).max(5)
})

/**
 * 生命体更新 Schema
 */
export const UpdateEntitySchema = z.object({
  name: z.string().min(1).max(50).optional(),
  avatar: z.string().url().optional(),
  personality: PersonalityParamsSchema.optional(),
  goals: z.array(GoalSchema).optional(),
  status: z.enum(['active', 'idle', 'evolving', 'paused', 'archived']).optional()
})

/**
 * 生命体查询 Schema
 */
export const QueryEntitySchema = z.object({
  userId: z.string().cuid().optional(),
  status: z.enum(['active', 'idle', 'evolving', 'paused', 'archived']).optional(),
  prototype: z.enum(['explorer', 'creator', 'socialite', 'scholar', 'dreamer']).optional(),
  page: z.number().int().positive().optional(),
  pageSize: z.number().int().positive().max(100).optional()
})

// 导出类型
export type PersonalityParams = z.infer<typeof PersonalityParamsSchema>
export type Goal = z.infer<typeof GoalSchema>
export type CreateEntityInput = z.infer<typeof CreateEntitySchema>
export type UpdateEntityInput = z.infer<typeof UpdateEntitySchema>
export type QueryEntityInput = z.infer<typeof QueryEntitySchema>
