import type { Entity, Event } from '@prisma/client'
import type { PersonalityParams } from 'shared-types'
import { randomInt, randomChoice, clamp } from 'shared-utils'

/**
 * Agent 决策结果
 */
export interface AgentDecision {
  action: string
  target?: string
  reasoning: string
  confidence: number
  emotionalState: {
    mood: number // -100 to 100
    energy: number // 0 to 100
    stress: number // 0 to 100
  }
}

/**
 * Agent 上下文
 */
export interface AgentContext {
  entity: Entity
  recentEvents: Event[]
  relationships: any[]
  memories: any[]
  currentGoals: any[]
  virtualTime: Date
}

/**
 * Agent 行为类型
 */
export enum AgentBehaviorType {
  EXPLORE = 'explore',
  SOCIALIZE = 'socialize',
  LEARN = 'learn',
  CREATE = 'create',
  REST = 'rest',
  REFLECT = 'reflect'
}

/**
 * Agent 运行时
 * 管理 Agent 的行为决策和执行
 */
export class AgentRuntime {
  /**
   * 根据性格参数决定行为倾向
   */
  private calculateBehaviorWeights(
    personality: PersonalityParams
  ): Record<AgentBehaviorType, number> {
    return {
      [AgentBehaviorType.EXPLORE]: personality.openness * 0.8 + personality.curiosity * 0.2,
      [AgentBehaviorType.SOCIALIZE]:
        personality.extraversion * 0.7 + personality.agreeableness * 0.3,
      [AgentBehaviorType.LEARN]: personality.conscientiousness * 0.6 + personality.curiosity * 0.4,
      [AgentBehaviorType.CREATE]: personality.creativity * 0.8 + personality.openness * 0.2,
      [AgentBehaviorType.REST]:
        (100 - personality.extraversion) * 0.5 + personality.neuroticism * 0.3,
      [AgentBehaviorType.REFLECT]:
        personality.conscientiousness * 0.5 + (100 - personality.extraversion) * 0.3
    }
  }

  /**
   * 选择行为
   */
  private selectBehavior(weights: Record<AgentBehaviorType, number>): AgentBehaviorType {
    // 加权随机选择
    const totalWeight = Object.values(weights).reduce((sum, w) => sum + w, 0)
    let random = Math.random() * totalWeight

    for (const [behavior, weight] of Object.entries(weights)) {
      random -= weight
      if (random <= 0) {
        return behavior as AgentBehaviorType
      }
    }

    return AgentBehaviorType.REST
  }

  /**
   * 计算情绪状态
   */
  private calculateEmotionalState(
    personality: PersonalityParams,
    recentEvents: Event[]
  ): AgentDecision['emotionalState'] {
    // 基础情绪
    let mood = 50 - personality.neuroticism * 0.3
    let energy = personality.extraversion * 0.5 + 50
    let stress = personality.neuroticism * 0.5

    // 根据最近事件调整
    recentEvents.slice(0, 5).forEach(event => {
      const impact = event.impact as any
      if (impact?.moodChange) {
        mood += impact.moodChange * 0.5
      }
    })

    return {
      mood: clamp(mood, -100, 100),
      energy: clamp(energy, 0, 100),
      stress: clamp(stress, 0, 100)
    }
  }

  /**
   * 生成决策推理
   */
  private generateReasoning(
    behavior: AgentBehaviorType,
    personality: PersonalityParams,
    context: AgentContext
  ): string {
    const reasoningTemplates = {
      [AgentBehaviorType.EXPLORE]: [
        '我对周围的环境充满好奇，想要探索新的地方。',
        '今天想去看看还没去过的区域。',
        '感觉有些地方还没有充分了解，想去探索一下。'
      ],
      [AgentBehaviorType.SOCIALIZE]: [
        '想找人聊聊天，分享一下最近的经历。',
        '感觉有点孤单，想和朋友们见见面。',
        '想了解一下其他人最近在做什么。'
      ],
      [AgentBehaviorType.LEARN]: [
        '今天想学习一些新知识，提升自己。',
        '有个技能一直想掌握，今天继续练习。',
        '感觉需要充实一下自己，学点新东西。'
      ],
      [AgentBehaviorType.CREATE]: [
        '脑海中有些创意，想把它们实现出来。',
        '今天灵感很好，想创作点什么。',
        '想做点有创造性的事情。'
      ],
      [AgentBehaviorType.REST]: [
        '感觉有点累了，需要休息一下。',
        '今天想放松一下，什么都不做。',
        '需要给自己一些独处的时间。'
      ],
      [AgentBehaviorType.REFLECT]: [
        '想回顾一下最近发生的事情。',
        '需要静下来思考一下人生。',
        '想整理一下自己的想法和感受。'
      ]
    }

    return randomChoice(reasoningTemplates[behavior])
  }

  /**
   * 做出决策
   */
  async makeDecision(context: AgentContext): Promise<AgentDecision> {
    const personality = context.entity.personality as PersonalityParams

    // 计算行为权重
    const weights = this.calculateBehaviorWeights(personality)

    // 根据目标调整权重
    context.currentGoals.forEach((goal: any) => {
      if (goal.type === 'exploration' && !goal.completed) {
        weights[AgentBehaviorType.EXPLORE] *= 1.5
      }
      if (goal.type === 'skill' && !goal.completed) {
        weights[AgentBehaviorType.LEARN] *= 1.5
      }
      if (goal.type === 'relationship' && !goal.completed) {
        weights[AgentBehaviorType.SOCIALIZE] *= 1.5
      }
    })

    // 根据能量水平调整
    const emotionalState = this.calculateEmotionalState(personality, context.recentEvents)
    if (emotionalState.energy < 30) {
      weights[AgentBehaviorType.REST] *= 2
    }
    if (emotionalState.stress > 70) {
      weights[AgentBehaviorType.REFLECT] *= 1.5
    }

    // 选择行为
    const behavior = this.selectBehavior(weights)

    // 生成推理
    const reasoning = this.generateReasoning(behavior, personality, context)

    // 计算置信度
    const confidence = clamp(
      (weights[behavior] / Math.max(...Object.values(weights))) * 100,
      0,
      100
    )

    return {
      action: behavior,
      reasoning,
      confidence,
      emotionalState
    }
  }

  /**
   * 执行决策（生成事件）
   */
  async executeDecision(
    decision: AgentDecision,
    context: AgentContext
  ): Promise<{
    eventType: string
    title: string
    description: string
    impact: any
  }> {
    const personality = context.entity.personality as PersonalityParams

    switch (decision.action) {
      case AgentBehaviorType.EXPLORE:
        return {
          eventType: 'exploration',
          title: '探索新区域',
          description: `${context.entity.name}${decision.reasoning}在探索过程中发现了一些有趣的事物。`,
          impact: {
            moodChange: randomInt(5, 15),
            personalityChange: {
              curiosity: 1,
              openness: 1
            }
          }
        }

      case AgentBehaviorType.SOCIALIZE:
        return {
          eventType: 'social',
          title: '社交互动',
          description: `${context.entity.name}${decision.reasoning}度过了愉快的社交时光。`,
          impact: {
            moodChange: randomInt(10, 20),
            personalityChange: {
              extraversion: 1,
              agreeableness: 1
            }
          }
        }

      case AgentBehaviorType.LEARN:
        return {
          eventType: 'learning',
          title: '学习新知识',
          description: `${context.entity.name}${decision.reasoning}学习过程很充实。`,
          impact: {
            moodChange: randomInt(5, 10),
            personalityChange: {
              conscientiousness: 1
            }
          }
        }

      case AgentBehaviorType.CREATE:
        return {
          eventType: 'achievement',
          title: '创作活动',
          description: `${context.entity.name}${decision.reasoning}创作过程让人满足。`,
          impact: {
            moodChange: randomInt(15, 25),
            personalityChange: {
              creativity: 2
            }
          }
        }

      case AgentBehaviorType.REST:
        return {
          eventType: 'rest',
          title: '休息放松',
          description: `${context.entity.name}${decision.reasoning}休息后感觉好多了。`,
          impact: {
            moodChange: randomInt(5, 10)
          }
        }

      case AgentBehaviorType.REFLECT:
        return {
          eventType: 'reflection',
          title: '自我反思',
          description: `${context.entity.name}${decision.reasoning}反思让思路更清晰了。`,
          impact: {
            moodChange: randomInt(0, 10),
            personalityChange: {
              conscientiousness: 1
            }
          }
        }

      default:
        return {
          eventType: 'random',
          title: '日常活动',
          description: `${context.entity.name}度过了平静的一天。`,
          impact: {
            moodChange: 0
          }
        }
    }
  }

  /**
   * 评估目标进度
   */
  evaluateGoalProgress(goal: any, recentEvents: Event[]): number {
    // 根据相关事件评估目标进度
    const relevantEvents = recentEvents.filter(event => {
      if (goal.type === 'exploration' && event.type === 'exploration') return true
      if (goal.type === 'skill' && event.type === 'learning') return true
      if (goal.type === 'relationship' && event.type === 'social') return true
      if (goal.type === 'achievement' && event.type === 'achievement') return true
      return false
    })

    // 每个相关事件增加 5-10 的进度
    const progressIncrease = relevantEvents.length * randomInt(5, 10)
    return Math.min(goal.progress + progressIncrease, 100)
  }

  /**
   * 更新性格参数
   */
  updatePersonality(
    currentPersonality: PersonalityParams,
    changes: Partial<PersonalityParams>
  ): PersonalityParams {
    const updated = { ...currentPersonality }

    for (const [key, change] of Object.entries(changes)) {
      if (key in updated) {
        const currentValue = updated[key as keyof PersonalityParams]
        updated[key as keyof PersonalityParams] = clamp(currentValue + change, 0, 100)
      }
    }

    return updated
  }
}

// 导出单例
export const agentRuntime = new AgentRuntime()
