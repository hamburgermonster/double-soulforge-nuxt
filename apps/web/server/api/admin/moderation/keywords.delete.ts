import { defineEventHandler, readBody } from 'h3'
import { db } from '../../database/client'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const { keyword } = body

    if (!keyword) {
      throw createError({
        statusCode: 400,
        message: '缺少敏感词'
      })
    }

    // 获取当前敏感词列表
    const config = await db.systemConfig.findUnique({
      where: { key: 'sensitive_keywords' }
    })

    let keywords = (config?.value as string[]) || []
    keywords = keywords.filter(k => k !== keyword)

    // 更新配置
    await db.systemConfig.upsert({
      where: { key: 'sensitive_keywords' },
      update: { value: keywords },
      create: { key: 'sensitive_keywords', value: keywords }
    })

    return {
      success: true,
      message: '敏感词已删除'
    }
  } catch (error) {
    console.error('Delete keyword error:', error)
    throw createError({
      statusCode: 500,
      message: '删除敏感词失败'
    })
  }
})

