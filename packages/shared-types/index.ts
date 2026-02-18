// 生命体基础类型
export interface Entity {
  id: string
  userId: string
  name: string
  avatar?: string
  prototype: EntityPrototype
  personality: PersonalityParams
  goals: Goal[]
  status: EntityStatus
  createdAt: Date
  updatedAt: Date
}

// 生命体原型
export enum EntityPrototype {
  EXPLORER = 'explorer', // 探索者
  CREATOR = 'creator', // 创造者
  SOCIALITE = 'socialite', // 社交家
  SCHOLAR = 'scholar', // 学者
  DREAMER = 'dreamer' // 梦想家
}

// 性格参数 (Big Five + 扩展)
export interface PersonalityParams {
  openness: number // 开放性 (0-100)
  conscientiousness: number // 尽责性 (0-100)
  extraversion: number // 外向性 (0-100)
  agreeableness: number // 宜人性 (0-100)
  neuroticism: number // 神经质 (0-100)
  creativity: number // 创造力 (0-100)
  curiosity: number // 好奇心 (0-100)
  empathy: number // 共情能力 (0-100)
}

// 生命体状态
export enum EntityStatus {
  ACTIVE = 'active', // 活跃
  IDLE = 'idle', // 空闲
  EVOLVING = 'evolving', // 进化中
  PAUSED = 'paused', // 暂停
  ARCHIVED = 'archived' // 已归档
}

// 目标
export interface Goal {
  id: string
  type: GoalType
  description: string
  progress: number
  deadline?: Date
  completed: boolean
}

export enum GoalType {
  SKILL = 'skill', // 技能习得
  RELATIONSHIP = 'relationship', // 关系建立
  ACHIEVEMENT = 'achievement', // 成就达成
  EXPLORATION = 'exploration' // 探索发现
}

// 事件
export interface Event {
  id: string
  entityId: string
  type: EventType
  title: string
  description: string
  participants: string[]
  impact: EventImpact
  timestamp: Date
  virtualTime: Date
  metadata?: Record<string, any>
}

export enum EventType {
  SOCIAL = 'social', // 社交事件
  LEARNING = 'learning', // 学习事件
  CONFLICT = 'conflict', // 冲突事件
  ACHIEVEMENT = 'achievement', // 成就事件
  RANDOM = 'random' // 随机事件
}

export interface EventImpact {
  personalityChange?: Partial<PersonalityParams>
  moodChange?: number
  relationshipChanges?: Array<{
    targetId: string
    change: number
  }>
}

// 关系
export interface Relationship {
  id: string
  entityId: string
  targetId: string
  type: RelationType
  strength: number // 0-100
  history: RelationshipEvent[]
  createdAt: Date
  updatedAt: Date
}

export enum RelationType {
  FRIEND = 'friend',
  RIVAL = 'rival',
  MENTOR = 'mentor',
  MENTEE = 'mentee',
  STRANGER = 'stranger'
}

export interface RelationshipEvent {
  timestamp: Date
  eventId: string
  strengthChange: number
}

// 记忆
export interface Memory {
  id: string
  entityId: string
  type: MemoryType
  content: string
  embedding?: number[]
  importance: number // 0-100
  emotionalValence: number // -100 to 100
  timestamp: Date
  virtualTime: Date
  metadata?: Record<string, any>
}

export enum MemoryType {
  WORKING = 'working', // 工作记忆 (短期)
  EPISODIC = 'episodic', // 情节记忆 (中期)
  SEMANTIC = 'semantic' // 语义记忆 (长期)
}

// 用户干预
export interface Intervention {
  id: string
  userId: string
  entityId: string
  type: InterventionType
  content: string
  cost: number
  timestamp: Date
}

export enum InterventionType {
  KNOWLEDGE = 'knowledge', // 知识投喂
  PERSONALITY_CARD = 'personality', // 性格修正卡
  EMERGENCY_RECALL = 'recall' // 紧急召回
}

// API 响应类型
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: {
    code: string
    message: string
  }
  timestamp: Date
}

// 分页
export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  hasMore: boolean
}
