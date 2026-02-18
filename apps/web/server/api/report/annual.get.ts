import { eventRepository, entityRepository, memoryRepository } from '../../database'

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event)
    const entityId = query.entityId as string
    const year = query.year ? parseInt(query.year as string) : new Date().getFullYear()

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

    // 计算年度范围
    const startOfYear = new Date(year, 0, 1, 0, 0, 0, 0)
    const endOfYear = new Date(year, 11, 31, 23, 59, 59, 999)

    // 获取全年的事件
    const prisma = (await import('../../database/client')).default
    const events = await prisma.event.findMany({
      where: {
        entityId,
        timestamp: {
          gte: startOfYear,
          lte: endOfYear
        }
      },
      orderBy: { timestamp: 'asc' }
    })

    // 获取全年的记忆
    const memories = await prisma.memory.findMany({
      where: {
        entityId,
        timestamp: {
          gte: startOfYear,
          lte: endOfYear
        }
      },
      orderBy: { importance: 'desc' }
    })

    // 获取全年的关系
    const relationships = await prisma.relationship.findMany({
      where: {
        entityId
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
      totalMemories: memories.length,
      totalRelationships: relationships.length,
      eventsByType: events.reduce((acc, e) => {
        acc[e.type] = (acc[e.type] || 0) + 1
        return acc
      }, {} as Record<string, number>),
      memoriesByType: memories.reduce((acc, m) => {
        acc[m.type] = (acc[m.type] || 0) + 1
        return acc
      }, {} as Record<string, number>),
      relationshipsByType: relationships.reduce((acc, r) => {
        acc[r.type] = (acc[r.type] || 0) + 1
        return acc
      }, {} as Record<string, number>)
    }

    // 按月统计
    const monthlyStats = []
    for (let month = 0; month < 12; month++) {
      const monthStart = new Date(year, month, 1, 0, 0, 0, 0)
      const monthEnd = new Date(year, month + 1, 0, 23, 59, 59, 999)

      const monthEvents = events.filter(e => 
        e.timestamp >= monthStart && e.timestamp <= monthEnd
      )

      monthlyStats.push({
        month: month + 1,
        eventCount: monthEvents.length,
        moodAverage: monthEvents.length > 0
          ? monthEvents.reduce((sum, e) => {
              const impact = e.impact as any
              return sum + (impact?.moodChange || 0)
            }, 0) / monthEvents.length
          : 0
      })
    }

    // 高光时刻（最重要的事件）
    const highlights = events
      .filter(e => {
        const metadata = e.metadata as any
        return metadata?.importance > 80 || e.type === 'achievement'
      })
      .sort((a, b) => {
        const aImportance = (a.metadata as any)?.importance || 0
        const bImportance = (b.metadata as any)?.importance || 0
        return bImportance - aImportance
      })
      .slice(0, 20)

    // 成长里程碑
    const milestones = []
    
    // 第一个事件
    if (events.length > 0) {
      milestones.push({
        type: 'first_event',
        title: '诞生时刻',
        description: '生命体的第一个事件',
        timestamp: events[0].timestamp,
        event: events[0]
      })
    }

    // 第一个朋友
    const firstFriend = relationships.find(r => r.type === 'friend')
    if (firstFriend) {
      milestones.push({
        type: 'first_friend',
        title: '第一个朋友',
        description: `与 ${firstFriend.target.name} 建立友谊`,
        timestamp: firstFriend.createdAt,
        relationship: firstFriend
      })
    }

    // 最重要的记忆
    if (memories.length > 0) {
      const topMemory = memories[0]
      milestones.push({
        type: 'top_memory',
        title: '最深刻的记忆',
        description: topMemory.content.substring(0, 100),
        timestamp: topMemory.timestamp,
        memory: topMemory
      })
    }

    // 性格变化分析
    const personalityChanges = analyzePersonalityChanges(events)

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
      monthlyTrend: monthlyStats.map(m => ({
        month: m.month,
        mood: m.moodAverage
      }))
    }

    // 社交网络分析
    const socialAnalysis = {
      totalConnections: relationships.length,
      strongestBond: relationships.reduce((max, r) => 
        r.strength > max.strength ? r : max
      , relationships[0] || { strength: 0 }),
      mostActiveMonth: monthlyStats.reduce((max, m) => 
        m.eventCount > max.eventCount ? m : max
      , monthlyStats[0] || { eventCount: 0 })
    }

    return {
      success: true,
      data: {
        entity: {
          id: entity.id,
          name: entity.name,
          prototype: entity.prototype,
          createdAt: entity.createdAt
        },
        year,
        stats,
        monthlyStats,
        highlights,
        milestones,
        personalityChanges,
        emotionalAnalysis,
        socialAnalysis,
        topMemories: memories.slice(0, 10),
        topRelationships: relationships
          .sort((a, b) => b.strength - a.strength)
          .slice(0, 10)
      }
    }
  } catch (error: any) {
    console.error('Generate annual report error:', error)
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || '生成年度回忆录失败'
    })
  }
})

// 分析性格变化
function analyzePersonalityChanges(events: any[]): any {
  const changes: Record<string, number> = {}
  
  events.forEach(e => {
    const impact = e.impact as any
    if (impact?.personalityChange) {
      Object.entries(impact.personalityChange).forEach(([key, value]) => {
        changes[key] = (changes[key] || 0) + (value as number)
      })
    }
  })

  return {
    totalChanges: Object.keys(changes).length,
    changes,
    mostChanged: Object.entries(changes)
      .sort(([, a], [, b]) => Math.abs(b) - Math.abs(a))
      .slice(0, 3)
      .map(([key, value]) => ({ trait: key, change: value }))
  }
}

// 计算波动性（标准差）
function calculateVolatility(values: number[]): number {
  if (values.length === 0) return 0
  const mean = values.reduce((sum, v) => sum + v, 0) / values.length
  const variance = values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / values.length
  return Math.sqrt(variance)
}

