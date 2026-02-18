import { defineStore } from 'pinia'

interface ReportStats {
  totalEvents: number
  totalMemories: number
  totalRelationships?: number
  eventsByType: Record<string, number>
  [key: string]: any
}

interface EmotionalAnalysis {
  averageMood: number
  moodRange: {
    min: number
    max: number
  }
  volatility: number
  [key: string]: any
}

interface Report {
  entity: {
    id: string
    name: string
    prototype: string
  }
  stats: ReportStats
  emotionalAnalysis: EmotionalAnalysis
  [key: string]: any
}

export const useReportStore = defineStore('report', {
  state: () => ({
    dailyReport: null as Report | null,
    weeklyReport: null as Report | null,
    annualReport: null as Report | null,
    loading: false,
    error: null as string | null
  }),

  actions: {
    /**
     * 获取日报
     */
    async fetchDailyReport(entityId: string, date?: Date) {
      this.loading = true
      this.error = null

      try {
        const params: any = { entityId }
        if (date) params.date = date.toISOString()

        const response = await $fetch('/api/report/daily', { params })

        if (response.success) {
          this.dailyReport = response.data
        }
      } catch (error: any) {
        this.error = error.message || '获取日报失败'
        console.error('Fetch daily report error:', error)
      } finally {
        this.loading = false
      }
    },

    /**
     * 获取周报
     */
    async fetchWeeklyReport(entityId: string, date?: Date) {
      this.loading = true
      this.error = null

      try {
        const params: any = { entityId }
        if (date) params.date = date.toISOString()

        const response = await $fetch('/api/report/weekly', { params })

        if (response.success) {
          this.weeklyReport = response.data
        }
      } catch (error: any) {
        this.error = error.message || '获取周报失败'
        console.error('Fetch weekly report error:', error)
      } finally {
        this.loading = false
      }
    },

    /**
     * 获取年度回忆录
     */
    async fetchAnnualReport(entityId: string, year?: number) {
      this.loading = true
      this.error = null

      try {
        const params: any = { entityId }
        if (year) params.year = year

        const response = await $fetch('/api/report/annual', { params })

        if (response.success) {
          this.annualReport = response.data
        }
      } catch (error: any) {
        this.error = error.message || '获取年度回忆录失败'
        console.error('Fetch annual report error:', error)
      } finally {
        this.loading = false
      }
    },

    /**
     * 创建分享
     */
    async createShare(reportType: 'daily' | 'weekly' | 'annual', reportData: any, entityId: string) {
      try {
        const response = await $fetch('/api/report/share', {
          method: 'POST',
          body: {
            reportType,
            reportData,
            entityId
          }
        })

        if (response.success) {
          return response.data
        }
      } catch (error: any) {
        console.error('Create share error:', error)
        throw error
      }
    },

    /**
     * 获取分享数据
     */
    async fetchShare(shareId: string) {
      try {
        const response = await $fetch(`/api/report/share/${shareId}`)

        if (response.success) {
          return response.data
        }
      } catch (error: any) {
        console.error('Fetch share error:', error)
        throw error
      }
    },

    /**
     * 清空数据
     */
    clear() {
      this.dailyReport = null
      this.weeklyReport = null
      this.annualReport = null
      this.error = null
    }
  }
})

