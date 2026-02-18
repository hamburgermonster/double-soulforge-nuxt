import type { Entity, Event } from '@prisma/client'
import type { PersonalityParams } from 'shared-types'
import { randomChoice } from 'shared-utils'

/**
 * 内容生成配置
 */
export interface ContentGenConfig {
  useAI: boolean
  apiKey?: string
  model?: string
}

/**
 * 生成的内容
 */
export interface GeneratedContent {
  type: 'diary' | 'dialogue' | 'monologue' | 'description'
  content: string
  metadata?: Record<string, any>
}

/**
 * Prompt 模板
 */
interface PromptTemplate {
  system: string
  user: string
}

/**
 * 内容生成服务
 * 生成生命体的日记、对话、独白等内容
 */
export class ContentGenService {
  private config: ContentGenConfig

  constructor(config?: Partial<ContentGenConfig>) {
    this.config = {
      useAI: config?.useAI ?? !!process.env.MOONSHOT_API_KEY,
      apiKey: config?.apiKey || process.env.MOONSHOT_API_KEY,
      model: config?.model || process.env.MOONSHOT_MODEL || 'moonshot-v1-8k'
    }
  }

  /**
   * 生成日记
   */
  async generateDiary(
    entity: Entity,
    recentEvents: Event[],
    memories: any[]
  ): Promise<GeneratedContent> {
    const personality = entity.personality as PersonalityParams

    if (this.config.useAI && this.config.apiKey) {
      return await this.generateDiaryWithAI(entity, recentEvents, memories)
    } else {
      return this.generateDiaryTemplate(entity, recentEvents, personality)
    }
  }

  /**
   * 使用 AI 生成日记
   */
  private async generateDiaryWithAI(
    entity: Entity,
    recentEvents: Event[],
    memories: any[]
  ): Promise<GeneratedContent> {
    const personality = entity.personality as PersonalityParams

    const prompt = this.buildDiaryPrompt(entity, recentEvents, memories, personality)

    try {
      const response = await fetch('https://api.moonshot.cn/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.config.apiKey}`
        },
        body: JSON.stringify({
          model: this.config.model,
          messages: [
            { role: 'system', content: prompt.system },
            { role: 'user', content: prompt.user }
          ],
          temperature: 0.8,
          max_tokens: 500
        })
      })

      if (!response.ok) {
        throw new Error(`Moonshot API error: ${response.statusText}`)
      }

      const data = await response.json()
      const content = data.choices[0].message.content

      return {
        type: 'diary',
        content,
        metadata: {
          model: this.config.model,
          generated: 'ai'
        }
      }
    } catch (error) {
      console.error('Failed to generate diary with AI:', error)
      return this.generateDiaryTemplate(entity, recentEvents, personality)
    }
  }

  /**
   * 构建日记 Prompt
   */
  private buildDiaryPrompt(
    entity: Entity,
    recentEvents: Event[],
    memories: any[],
    personality: PersonalityParams
  ): PromptTemplate {
    const personalityDesc = this.describePersonality(personality)
    const eventsDesc = recentEvents.map(e => `- ${e.title}: ${e.description}`).join('\n')
    const memoriesDesc = memories
      .slice(0, 3)
      .map(m => `- ${m.content}`)
      .join('\n')

    return {
      system: `你是一个虚拟生命体的内心声音，负责撰写它的日记。
性格特点：${personalityDesc}
写作风格应该反映这个性格，使用第一人称，真实自然，有情感。`,
      user: `请为名叫"${entity.name}"的生命体写一篇日记。

最近发生的事件：
${eventsDesc}

相关记忆：
${memoriesDesc}

请写一篇150-300字的日记，表达今天的感受和想法。`
    }
  }

  /**
   * 使用模板生成日记
   */
  private generateDiaryTemplate(
    entity: Entity,
    recentEvents: Event[],
    personality: PersonalityParams
  ): GeneratedContent {
    const templates = [
      `今天${this.describeDay(recentEvents)}。${this.describeFeeling(personality, recentEvents)}`,
      `${this.describeDay(recentEvents)}。${this.reflectOnEvents(recentEvents)}`,
      `今天的经历让我${this.describeEmotion(recentEvents)}。${this.lookForward(personality)}`
    ]

    const content = randomChoice(templates)

    return {
      type: 'diary',
      content,
      metadata: {
        generated: 'template'
      }
    }
  }

  /**
   * 生成对话
   */
  async generateDialogue(
    entity: Entity,
    targetEntity: Entity,
    context: string
  ): Promise<GeneratedContent> {
    const personality = entity.personality as PersonalityParams

    if (this.config.useAI && this.config.apiKey) {
      return await this.generateDialogueWithAI(entity, targetEntity, context)
    } else {
      return this.generateDialogueTemplate(entity, targetEntity, personality)
    }
  }

  /**
   * 使用 AI 生成对话
   */
  private async generateDialogueWithAI(
    entity: Entity,
    targetEntity: Entity,
    context: string
  ): Promise<GeneratedContent> {
    const personality = entity.personality as PersonalityParams
    const personalityDesc = this.describePersonality(personality)

    try {
      const response = await fetch('https://api.moonshot.cn/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.config.apiKey}`
        },
        body: JSON.stringify({
          model: this.config.model,
          messages: [
            {
              role: 'system',
              content: `你是${entity.name}，性格特点：${personalityDesc}。请用符合这个性格的方式说话。`
            },
            {
              role: 'user',
              content: `你遇到了${targetEntity.name}。场景：${context}。请说一句话。`
            }
          ],
          temperature: 0.9,
          max_tokens: 100
        })
      })

      if (!response.ok) {
        throw new Error(`Moonshot API error: ${response.statusText}`)
      }

      const data = await response.json()
      const content = data.choices[0].message.content

      return {
        type: 'dialogue',
        content,
        metadata: {
          model: this.config.model,
          generated: 'ai',
          speaker: entity.name,
          target: targetEntity.name
        }
      }
    } catch (error) {
      console.error('Failed to generate dialogue with AI:', error)
      return this.generateDialogueTemplate(entity, targetEntity, personality)
    }
  }

  /**
   * 使用模板生成对话
   */
  private generateDialogueTemplate(
    entity: Entity,
    targetEntity: Entity,
    personality: PersonalityParams
  ): GeneratedContent {
    const greetings =
      personality.extraversion > 60
        ? ['嗨！很高兴见到你！', '你好啊！今天过得怎么样？', '哇，真巧在这里遇到你！']
        : ['你好。', '嗨。', '好久不见。']

    const content = randomChoice(greetings)

    return {
      type: 'dialogue',
      content,
      metadata: {
        generated: 'template',
        speaker: entity.name,
        target: targetEntity.name
      }
    }
  }

  /**
   * 生成内心独白
   */
  async generateMonologue(entity: Entity, situation: string): Promise<GeneratedContent> {
    const personality = entity.personality as PersonalityParams

    if (this.config.useAI && this.config.apiKey) {
      return await this.generateMonologueWithAI(entity, situation)
    } else {
      return this.generateMonologueTemplate(entity, situation, personality)
    }
  }

  /**
   * 使用 AI 生成独白
   */
  private async generateMonologueWithAI(
    entity: Entity,
    situation: string
  ): Promise<GeneratedContent> {
    const personality = entity.personality as PersonalityParams
    const personalityDesc = this.describePersonality(personality)

    try {
      const response = await fetch('https://api.moonshot.cn/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.config.apiKey}`
        },
        body: JSON.stringify({
          model: this.config.model,
          messages: [
            {
              role: 'system',
              content: `你是${entity.name}的内心声音。性格：${personalityDesc}。用第一人称表达内心想法。`
            },
            {
              role: 'user',
              content: `当前情况：${situation}。请表达内心的想法和感受。`
            }
          ],
          temperature: 0.8,
          max_tokens: 200
        })
      })

      if (!response.ok) {
        throw new Error(`Moonshot API error: ${response.statusText}`)
      }

      const data = await response.json()
      const content = data.choices[0].message.content

      return {
        type: 'monologue',
        content,
        metadata: {
          model: this.config.model,
          generated: 'ai'
        }
      }
    } catch (error) {
      console.error('Failed to generate monologue with AI:', error)
      return this.generateMonologueTemplate(entity, situation, personality)
    }
  }

  /**
   * 使用模板生成独白
   */
  private generateMonologueTemplate(
    entity: Entity,
    situation: string,
    personality: PersonalityParams
  ): GeneratedContent {
    const thoughts = [
      `${situation}...我该怎么办呢？`,
      `面对${situation}，我感到${this.getEmotionWord(personality)}。`,
      `${situation}。这让我想起了以前的经历。`
    ]

    const content = randomChoice(thoughts)

    return {
      type: 'monologue',
      content,
      metadata: {
        generated: 'template'
      }
    }
  }

  /**
   * 描述性格
   */
  private describePersonality(personality: PersonalityParams): string {
    const traits: string[] = []

    if (personality.openness > 70) traits.push('开放好奇')
    if (personality.conscientiousness > 70) traits.push('认真负责')
    if (personality.extraversion > 70) traits.push('外向活泼')
    if (personality.agreeableness > 70) traits.push('友善温和')
    if (personality.creativity > 70) traits.push('富有创造力')

    return traits.length > 0 ? traits.join('、') : '性格平和'
  }

  /**
   * 描述一天
   */
  private describeDay(events: Event[]): string {
    if (events.length === 0) return '过得很平静'
    if (events.length === 1) return events[0].title
    return `经历了${events.length}件事情`
  }

  /**
   * 描述感受
   */
  private describeFeeling(personality: PersonalityParams, events: Event[]): string {
    const feelings = ['充实', '有意义', '值得回味']
    return `感觉${randomChoice(feelings)}。`
  }

  /**
   * 反思事件
   */
  private reflectOnEvents(events: Event[]): string {
    if (events.length > 0) {
      return `${events[0].description}这让我有了新的思考。`
    }
    return '今天让我有了一些新的想法。'
  }

  /**
   * 描述情绪
   */
  private describeEmotion(events: Event[]): string {
    const emotions = ['充实', '满足', '有所收获', '若有所思']
    return randomChoice(emotions)
  }

  /**
   * 展望未来
   */
  private lookForward(personality: PersonalityParams): string {
    if (personality.openness > 60) {
      return '期待明天会有新的发现。'
    }
    return '希望明天也能过得充实。'
  }

  /**
   * 获取情绪词
   */
  private getEmotionWord(personality: PersonalityParams): string {
    if (personality.neuroticism > 60) {
      return randomChoice(['紧张', '不安', '担心'])
    }
    return randomChoice(['平静', '好奇', '期待'])
  }
}

// 导出单例
export const contentGenService = new ContentGenService()
