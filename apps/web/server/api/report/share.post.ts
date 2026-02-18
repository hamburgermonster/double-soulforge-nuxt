export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const { reportType, reportData, entityId } = body

    if (!reportType || !reportData || !entityId) {
      throw createError({
        statusCode: 400,
        message: '缺少必要参数'
      })
    }

    // 生成分享链接
    const shareId = generateShareId()
    const shareUrl = `${getRequestURL(event).origin}/share/${shareId}`

    // 存储分享数据到 Redis（24小时过期）
    const redis = (await import('../../cache/client')).default
    await redis.set(
      `share:${shareId}`,
      JSON.stringify({
        reportType,
        reportData,
        entityId,
        createdAt: new Date().toISOString()
      }),
      'EX',
      86400 // 24小时
    )

    // 生成社交卡片数据
    const card = generateSocialCard(reportType, reportData)

    return {
      success: true,
      data: {
        shareId,
        shareUrl,
        card
      }
    }
  } catch (error: any) {
    console.error('Create share error:', error)
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || '创建分享失败'
    })
  }
})

// 生成分享 ID
function generateShareId(): string {
  return Math.random().toString(36).substring(2, 15) + 
         Math.random().toString(36).substring(2, 15)
}

// 生成社交卡片
function generateSocialCard(reportType: string, reportData: any) {
  const entity = reportData.entity

  let title = ''
  let description = ''
  let stats = []

  switch (reportType) {
    case 'daily':
      title = `${entity.name} 的日报`
      description = `今天发生了 ${reportData.stats.totalEvents} 个事件`
      stats = [
        { label: '事件数', value: reportData.stats.totalEvents },
        { label: '记忆数', value: reportData.stats.totalMemories },
        { label: '情绪', value: reportData.emotionalAnalysis.averageMood.toFixed(1) }
      ]
      break
    case 'weekly':
      title = `${entity.name} 的周报`
      description = `本周发生了 ${reportData.stats.totalEvents} 个事件`
      stats = [
        { label: '事件数', value: reportData.stats.totalEvents },
        { label: '记忆数', value: reportData.stats.totalMemories },
        { label: '关系变化', value: reportData.stats.relationshipChanges }
      ]
      break
    case 'annual':
      title = `${entity.name} 的 ${reportData.year} 年度回忆录`
      description = `这一年发生了 ${reportData.stats.totalEvents} 个事件`
      stats = [
        { label: '事件数', value: reportData.stats.totalEvents },
        { label: '记忆数', value: reportData.stats.totalMemories },
        { label: '关系数', value: reportData.stats.totalRelationships }
      ]
      break
  }

  return {
    title,
    description,
    stats,
    entity: {
      name: entity.name,
      prototype: entity.prototype
    }
  }
}

