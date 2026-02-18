import { defineEventHandler } from 'h3'

export default defineEventHandler(async (event) => {
  // 返回默认配置
  return {
    timeEngine: {
      accelerationRatio: 100,
      tickInterval: 60,
      autoAdvance: true
    },
    eventGeneration: {
      frequency: 5,
      socialProbability: 30,
      enableRandomEvents: true
    },
    aiGeneration: {
      model: 'gpt-3.5-turbo',
      temperature: 0.7,
      maxTokens: 1000
    },
    memory: {
      shortTermCapacity: 100,
      compressionThreshold: 80,
      autoCompression: true
    },
    limits: {
      maxEntitiesPerUser: 10,
      apiRateLimit: 100,
      maintenanceMode: false
    },
    features: {
      enableCommunity: true,
      enableReports: true,
      enableIntervention: true,
      enableWebSocket: true
    }
  }
})

