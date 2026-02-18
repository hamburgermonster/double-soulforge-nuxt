import { defineStore } from 'pinia'
import type { CreateInterventionInput } from 'shared-types/schemas'

export const useInterventionStore = defineStore('intervention', {
  state: () => ({
    todayCount: 0,
    maxPerDay: 3,
    loading: false,
    error: null as string | null
  }),

  getters: {
    canIntervene: state => state.todayCount < state.maxPerDay,
    remainingCount: state => Math.max(0, state.maxPerDay - state.todayCount)
  },

  actions: {
    /**
     * 创建干预
     */
    async createIntervention(data: CreateInterventionInput) {
      if (!this.canIntervene) {
        throw new Error(`今日干预次数已达上限（${this.maxPerDay}次）`)
      }

      this.loading = true
      this.error = null

      try {
        const response = await $fetch('/api/intervention/create', {
          method: 'POST',
          body: data
        })

        if (response.success) {
          this.todayCount++
          return response.data
        }
      } catch (error: any) {
        this.error = error.message || '创建干预失败'
        console.error('Create intervention error:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    /**
     * 重置今日计数（每天凌晨调用）
     */
    resetDailyCount() {
      this.todayCount = 0
    },

    /**
     * 设置最大干预次数
     */
    setMaxPerDay(max: number) {
      this.maxPerDay = max
    }
  }
})
