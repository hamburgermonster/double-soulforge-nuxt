import { defineEventHandler } from 'h3'
import { db } from '../../database/client'

export default defineEventHandler(async (event) => {
  try {
    // 获取审核统计
    const [pending, approved, rejected, reported] = await Promise.all([
      db.moderationItem.count({ where: { status: 'pending' } }),
      db.moderationItem.count({ where: { status: 'approved' } }),
      db.moderationItem.count({ where: { status: 'rejected' } }),
      db.moderationItem.count({ where: { flagged: true } })
    ])

    // 获取待审核项目
    const items = await db.moderationItem.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: {
        user: {
          select: { id: true, username: true }
        }
      }
    })

    // 获取敏感词列表
    const keywordsData = await db.systemConfig.findUnique({
      where: { key: 'sensitive_keywords' }
    })
    const keywords = keywordsData?.value as string[] || []

    return {
      stats: {
        pending,
        approved,
        rejected,
        reported
      },
      items: items.map(item => ({
        id: item.id,
        type: item.type,
        content: item.content,
        reason: item.reason,
        source: item.source,
        userId: item.userId,
        status: item.status,
        flagged: item.flagged,
        reportCount: item.reportCount,
        createdAt: item.createdAt.toISOString()
      })),
      keywords
    }
  } catch (error) {
    console.error('Moderation data fetch error:', error)
    throw createError({
      statusCode: 500,
      message: '获取审核数据失败'
    })
  }
})

