import { defineEventHandler, readBody } from 'h3'
import { db } from '../../database/client'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)

    // 扁平化配置对象
    const configUpdates = [
      { key: 'time_acceleration_ratio', value: body.timeEngine.accelerationRatio },
      { key: 'time_tick_interval', value: body.timeEngine.tickInterval },
      { key: 'time_auto_advance', value: body.timeEngine.autoAdvance },
      { key: 'event_frequency', value: body.eventGeneration.frequency },
      { key: 'event_social_probability', value: body.eventGeneration.socialProbability },
      { key: 'event_random_enabled', value: body.eventGeneration.enableRandomEvents },
      { key: 'ai_model', value: body.aiGeneration.model },
      { key: 'ai_temperature', value: body.aiGeneration.temperature },
      { key: 'ai_max_tokens', value: body.aiGeneration.maxTokens },
      { key: 'memory_short_term_capacity', value: body.memory.shortTermCapacity },
      { key: 'memory_compression_threshold', value: body.memory.compressionThreshold },
      { key: 'memory_auto_compression', value: body.memory.autoCompression },
      { key: 'max_entities_per_user', value: body.limits.maxEntitiesPerUser },
      { key: 'api_rate_limit', value: body.limits.apiRateLimit },
      { key: 'maintenance_mode', value: body.limits.maintenanceMode },
      { key: 'feature_community', value: body.features.enableCommunity },
      { key: 'feature_reports', value: body.features.enableReports },
      { key: 'feature_intervention', value: body.features.enableIntervention },
      { key: 'feature_websocket', value: body.features.enableWebSocket }
    ]

    // 批量更新配置
    await Promise.all(
      configUpdates.map(config =>
        db.systemConfig.upsert({
          where: { key: config.key },
          update: { value: config.value },
          create: { key: config.key, value: config.value }
        })
      )
    )

    return {
      success: true,
      message: '配置已保存'
    }
  } catch (error) {
    console.error('Config update error:', error)
    throw createError({
      statusCode: 500,
      message: '保存配置失败'
    })
  }
})

