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

    // 计算周范围（最近7天）
    const endOfWeek = new Date(date)
    endOfWeek.setHours(23, 59, 59, 999)
    const startOfWeek = new Date(date)
    startOfWeek.setDate(startOfWeek.getDate() - 6)
    startOfWeek.setHours(0, 0, 0, 0)

    // 获取本周的事件
    const prisma = (await import('../../database/client')).default
    const events = await prisma.event.findMany({
      where: {
        entityId,
        timestamp: {
          gte: startOfWeek,
          lte: endOfWeek
        }
      },
      orderBy: { timestamp: 'asc' }
    })

    // 获取本周的记忆
    const memories = await prisma.memory.findMany({
      where: {
        entityId,
        timestamp: {
          gte: startOfWeek,
          lte: endOfWeek
        }
      },
      orderBy: { importance: 'desc' },
      take: 20
    })

    // 获取本周的关系变化
    const relationships = await prisma.relationship.findMany({
      where: {
        entityId,
        updatedAt: {
          gte: startOfWeek,
          lte: endOfWeek
        }
      },
      include: {
        target: {
          select: {
            id: true,
            name: true,
            prototype: true
          }
        }
      }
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
        : 0,
      relationshipChanges: relationships.length
    }

    // 按天统计
    const dailyStats = []
    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek)
      day.setDate(day.getDate() + i)
      const dayStart = new Date(day)
      dayStart.setHours(0, 0, 0, 0)
      const dayEnd = new Date(day)
      dayEnd.setHours(23, 59, 59, 999)

      const dayEvents = events.filter(e => 
        e.timestamp >= dayStart && e.timestamp <= dayEnd
      )

      dailyStats.push({
        date: day.toISOString().split('T')[0],
        eventCount: dayEvents.length,
        moodAverage: dayEvents.length > 0
          ? dayEvents.reduce((sum, e) => {
              const impact = e.impact as any
              return sum + (impact?.moodChange || 0)
            }, 0) / dayEvents.length
          : 0
      })
    }

    // 情绪分析
    const emotionalData = events.map(e => {
      const impact = e.impact as any
      return {
        timestamp: e.timestamp,
        mood: impact?.moodChange || 0
      }
    })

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
      trend: calculateTrend(dailyStats.map(d => d.moodAverage))
    }

    // 关键事件
    const keyEvents = events
      .filter(e => {
        const metadata = e.metadata as any
        return metadata?.importance > 70 || ['achievement', 'conflict'].includes(e.type)
      })
      .slice(0, 10)

    // 成长亮点
    const highlights = {
      mostActiveDay: dailyStats.reduce((max, day) => 
        day.eventCount > max.eventCount ? day : max
      , dailyStats[0]),
      topMemories: memories.slice(0, 5),
      newRelationships: relationships.filter(r => {
        const history = r.history as any[]
        return history && history.length === 1
      }),
      strengthenedRelationships: relationships.filter(r => {
        const history = r.history as any[]
        if (!history || history.length < 2) return false
        const recent = history[history.length - 1]
        return recent.strengthChange > 0
      })
    }

    return {
      success: true,
      data: {
        entity: {
          id: entity.id,
          name: entity.name,
          prototype: entity.prototype
        },
        weekRange: {
          start: startOfWeek.toISOString(),
          end: endOfWeek.toISOString()
        },
        stats,
        dailyStats,
        emotionalAnalysis,
        keyEvents,
        highlights,
        memories,
        relationships
      }
    }
  } catch (error: any) {
    console.error('Generate weekly report error:', error)
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || '生成周报失败'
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

// 计算趋势（线性回归斜率）
function calculateTrend(values: number[]): 'up' | 'down' | 'stable' {
  if (values.length < 2) return 'stable'
  
  const n = values.length
  const sumX = (n * (n - 1)) / 2
  const sumY = values.reduce((sum, v) => sum + v, 0)
  const sumXY = values.reduce((sum, v, i) => sum + i * v, 0)
  const sumX2 = (n * (n - 1) * (2 * n - 1)) / 6
  
  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX)
  
  if (slope > 5) return 'up'
  if (slope < -5) return 'down'
  return 'stable'
}

