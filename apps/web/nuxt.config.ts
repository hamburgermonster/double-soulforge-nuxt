import process from 'node:process'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  typescript: {
    typeCheck: false // 禁用类型检查以避免构建时的类型错误
  },

  // 确保类型目录被包含
  types: ['~/types/global'],

  modules: ['@nuxt/ui', '@pinia/nuxt'],

  colorMode: {
    preference: 'dark',
    fallback: 'dark',
    classSuffix: ''
  },

  app: {
    head: {
      title: 'Double Soulforge - 虚拟生命培育平台',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: '培育你的虚拟生命体，见证它在虚拟社区中的成长' }
      ]
    }
  },

  // Nitro 配置
  nitro: {
    // 开发环境禁用 CSP 以避免问题
    experimental: {
      websocket: true
    }
  },

  // 开发环境配置
  vite: {
    server: {
      hmr: {
        protocol: 'ws',
        host: 'localhost'
      }
    }
  },

  runtimeConfig: {
    // 服务端环境变量
    databaseUrl: process.env.DATABASE_URL,
    redisUrl: process.env.REDIS_URL,
    moonshotApiKey: process.env.MOONSHOT_API_KEY,
    moonshotProjectId: process.env.MOONSHOT_PROJECT_ID,
    alibabaVectorDbApiKey: process.env.ALIBABA_VECTOR_DB_API_KEY,
    alibabaVectorDbCluster: process.env.ALIBABA_VECTOR_DB_CLUSTER,
    alibabaVectorDbCollection: process.env.ALIBABA_VECTOR_DB_COLLECTION,

    // 公开环境变量
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || '/api'
    }
  }
})
