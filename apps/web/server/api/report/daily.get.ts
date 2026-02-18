import { eventRepository, entityRepository, memoryRepository } from '../../database'

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event)
    const entityId = query.entityId as string
    const date = query.date ? new Date(query.date as string) : new Date()

    if (!entityId) {
      throw createError({
        statusCode: 400,
        message: '缺少 entityId 参数'
      })
    }

    // 获取生命体信息
    const entity = await entityRepository.findById(entityId)
    if (!entity) {
      throw createError({
        statusCode: 404,
        message: '生命体不存在'
      })
    }

    // 计算日期范围（当天）
    const startOfDay = new Date(date)
    startOfDay.setHours(0, 0, 0, 0)
    const endOfDay = new Date(date)
    endOfDay.setHours(23, 59, 59, 999)

    // 获取当天的事件
    const prisma = (await import('../../database/client')).default
    const events = await prisma.event.findMany({
      where: {
        entityId,
        timestamp: {
          gte: startOfDay,
          lte: endOfDay
        }
      },
      orderBy: { timestamp: 'asc' }
    })

    // 获取当天的记忆
    const memories = await prisma.memory.findMany({
      where: {
        entityId,
        timestamp: {
          gte: startOfDay,
          lte: endOfDay
        }
      },
      orderBy: { importance: 'desc' },
      take: 10
    })

    // 统计数据
    const stats = {
      totalEvents: events.length,
      eventsByType: events.reduce((acc, e) => {
        acc[e.type] = (acc[e.type] || 0) + 1
        return acc
      }, {} as Record<string, number>),
      totalMemories: memories.length,
      averageImportance: memories.length > 0
        ? memories.reduce((sum, m) => sum + m.importance, 0) / memories.length
        : 0
    }

    // 情绪分析
    const emotionalData = events.map(e => {
      const impact = e.impact as any
      return {
        timestamp: e.timestamp,
        mood: impact?.moodChange || 0
      }
    })

    // 计算情绪波动
    const moodChanges = emotionalData.map(d => d.mood)
    const emotionalAnalysis = {
      averageMood: moodChanges.length > 0
        ? moodChanges.reduce((sum, m) => sum + m, 0) / moodChanges.length
        : 0,
      moodRange: {
        min: Math.min(...moodChanges, 0),
        max: Math.max(...moodChanges, 0)
      },
      volatility: calculateVolatility(moodChanges),
      timeline: emotionalData
    }

    // 关键事件（重要性高的）
    const keyEvents = events
      .filter(e => {
        const metadata = e.metadata as any
        return metadata?.importance > 70 || ['achievement', 'conflict'].includes(e.type)
      })
      .slice(0, 5)

    return {
      success: true,
      data: {
        entity: {
          id: entity.id,
          name: entity.name,
          prototype: entity.prototype
        },
        date: date.toISOString(),
        stats,
        emotionalAnalysis,
        keyEvents,
        events,
        memories
      }
    }
  } catch (error: any) {
    console.error('Generate daily report error:', error)
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || '生成日报失败'
    })
  }
})

// 计算波动性（标准差）
function calculateVolatility(values: number[]): number {
  if (values.length === 0) return 0
  const mean = values.reduce((sum, v) => sum + v, 0) / values.length
  const variance = values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / values.length
  return Math.sqrt(variance)
}

