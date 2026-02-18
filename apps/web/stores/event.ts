import { defineStore } from 'pinia'
import type { Event } from '@prisma/client'

export const useEventStore = defineStore('event', {
  state: () => ({
    events: [] as Event[],
    loading: false,
    error: null as string | null,
    total: 0,
    page: 1,
    pageSize: 20
  }),

  getters: {
    hasMore: state => state.events.length < state.total
  },

  actions: {
    /**
     * 获取生命体的事件列表
     */
    async fetchEvents(entityId: string, page: number = 1) {
      this.loading = true
      this.error = null
      this.page = page

      try {
        const response = await $fetch(`/api/entity/${entityId}/events`, {
          params: {
            page,
            pageSize: this.pageSize
          }
        })

        if (response.success) {
          if (page === 1) {
            this.events = response.data.items
          } else {
            this.events.push(...response.data.items)
          }
          this.total = response.data.total
        }
      } catch (error: any) {
        this.error = error.message || '获取事件列表失败'
        console.error('Fetch events error:', error)
      } finally {
        this.loading = false
      }
    },

    /**
     * 加载更多事件
     */
    async loadMore(entityId: string) {
      if (!this.hasMore || this.loading) return
      await this.fetchEvents(entityId, this.page + 1)
    },

    /**
     * 清空事件列表
     */
    clear() {
      this.events = []
      this.total = 0
      this.page = 1
    }
  }
})
