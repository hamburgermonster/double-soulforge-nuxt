import { z } from 'zod'

/**
 * 用户注册 Schema
 */
export const RegisterUserSchema = z.object({
  email: z.string().email(),
  username: z
    .string()
    .min(3)
    .max(20)
    .regex(/^[a-zA-Z0-9_]+$/),
  password: z.string().min(8).max(100)
})

/**
 * 用户登录 Schema
 */
export const LoginUserSchema = z.object({
  email: z.string().email(),
  password: z.string()
})

/**
 * 用户更新 Schema
 */
export const UpdateUserSchema = z.object({
  username: z
    .string()
    .min(3)
    .max(20)
    .regex(/^[a-zA-Z0-9_]+$/)
    .optional(),
  avatar: z.string().url().optional()
})

/**
 * 修改密码 Schema
 */
export const ChangePasswordSchema = z.object({
  oldPassword: z.string(),
  newPassword: z.string().min(8).max(100)
})

// 导出类型
export type RegisterUserInput = z.infer<typeof RegisterUserSchema>
export type LoginUserInput = z.infer<typeof LoginUserSchema>
export type UpdateUserInput = z.infer<typeof UpdateUserSchema>
export type ChangePasswordInput = z.infer<typeof ChangePasswordSchema>
