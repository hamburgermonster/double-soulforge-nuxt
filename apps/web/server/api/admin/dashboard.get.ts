import { defineEventHandler } from 'h3'
import { db } from '../../database/client'

export default defineEventHandler(async (event) => {
  try {
    // 获取统计数据
    const [
      totalUsers,
      activeEntities,
      todayEvents,
      lastWeekUsers,
      lastWeekEntities,
      lastWeekEvents
    ] = await Promise.all([
      db.user.count(),
      db.entity.count({ where: { status: 'active' } }),
      db.event.count({
        where: {
          createdAt: {
            gte: new Date(new Date().setHours(0, 0, 0, 0))
          }
        }
      }),
      db.user.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
          }
        }
      }),
      db.entity.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
          }
        }
      }),
      db.event.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
          }
        }
      })
    ])

    // 计算增长率
    const userGrowth = lastWeekUsers > 0 ? `+${((lastWeekUsers / totalUsers) * 100).toFixed(1)}%` : '+0%'
    const entityGrowth = lastWeekEntities > 0 ? `+${((lastWeekEntities / activeEntities) * 100).toFixed(1)}%` : '+0%'
    const eventGrowth = lastWeekEvents > 0 ? `+${((lastWeekEvents / todayEvents) * 100).toFixed(1)}%` : '+0%'

    // 计算系统健康度
    const systemHealth = 95 // 简化计算，实际应该基于多个指标

    // 获取最近7天的生命体创建趋势
    const entityTrend = await db.$queryRaw`
      SELECT DATE(created_at) as date, COUNT(*) as count
      FROM entities
      WHERE created_at >= NOW() - INTERVAL '7 days'
      GROUP BY DATE(created_at)
      ORDER BY date ASC
    ` as any[]

    // 获取最近7天的用户活跃度
    const userActivity = await db.$queryRaw`
      SELECT DATE(last_login_at) as date, COUNT(DISTINCT user_id) as count
      FROM users
      WHERE last_login_at >= NOW() - INTERVAL '7 days'
      GROUP BY DATE(last_login_at)
      ORDER BY date ASC
    ` as any[]

    // 模拟性能数据
    const performance = {
      cpu: Math.floor(Math.random() * 30 + 20), // 20-50%
      memory: Math.floor(Math.random() * 20 + 40), // 40-60%
      responseTime: Math.floor(Math.random() * 100 + 50) // 50-150ms
    }

    // 获取异常告警
    const alerts = [
      // 这里可以从日志或监控系统获取真实告警
    ]

    return {
      stats: {
        totalUsers,
        activeEntities,
        todayEvents,
        systemHealth,
        userGrowth,
        entityGrowth,
        eventGrowth,
        healthChange: '+2%'
      },
      charts: {
        entityTrend: {
          labels: entityTrend.map(d => new Date(d.date).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })),
          data: entityTrend.map(d => Number(d.count))
        },
        userActivity: {
          labels: userActivity.map(d => new Date(d.date).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })),
          data: userActivity.map(d => Number(d.count))
        }
      },
      performance,
      alerts
    }
  } catch (error) {
    console.error('Dashboard data fetch error:', error)
    throw createError({
      statusCode: 500,
      message: '获取仪表盘数据失败'
    })
  }
})

