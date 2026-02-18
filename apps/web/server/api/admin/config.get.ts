import { defineEventHandler } from 'h3'
import { db } from '../../database/client'

export default defineEventHandler(async (event) => {
  try {
    // 获取所有系统配置
    const configs = await db.systemConfig.findMany()

    // 转换为配置对象
    const configMap: Record<string, any> = {}
    configs.forEach(config => {
      configMap[config.key] = config.value
    })

    // 返回结构化配置
    return {
      timeEngine: {
        accelerationRatio: configMap.time_acceleration_ratio || 100,
        tickInterval: configMap.time_tick_interval || 60,
        autoAdvance: configMap.time_auto_advance !== false
      },
      eventGeneration: {
        frequency: configMap.event_frequency || 5,
        socialProbability: configMap.event_social_probability || 30,
        enableRandomEvents: configMap.event_random_enabled !== false
      },
      aiGeneration: {
        model: configMap.ai_model || 'gpt-3.5-turbo',
        temperature: configMap.ai_temperature || 0.7,
        maxTokens: configMap.ai_max_tokens || 1000
      },
      memory: {
        shortTermCapacity: configMap.memory_short_term_capacity || 100,
        compressionThreshold: configMap.memory_compression_threshold || 80,
        autoCompression: configMap.memory_auto_compression !== false
      },
      limits: {
        maxEntitiesPerUser: configMap.max_entities_per_user || 10,
        apiRateLimit: configMap.api_rate_limit || 100,
        maintenanceMode: configMap.maintenance_mode === true
      },
      features: {
        enableCommunity: configMap.feature_community !== false,
        enableReports: configMap.feature_reports !== false,
        enableIntervention: configMap.feature_intervention !== false,
        enableWebSocket: configMap.feature_websocket !== false
      }
    }
  } catch (error) {
    console.error('Config fetch error:', error)
    throw createError({
      statusCode: 500,
      message: '获取配置失败'
    })
  }
})

