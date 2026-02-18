import { defineStore } from 'pinia'
import type { Event, Entity } from '@prisma/client'

interface CommunityEvent extends Event {
  entity?: {
    id: string
    name: string
    avatar?: string | null
    prototype: string
  }
}

interface NetworkNode {
  id: string
  label: string
  prototype: string
  status: string
  isUserEntity: boolean
}

interface NetworkEdge {
  id: string
  from: string
  to: string
  type: string
  strength: number
  label: string
}

export const useCommunityStore = defineStore('community', {
  state: () => ({
    events: [] as CommunityEvent[],
    entities: [] as Entity[],
    network: {
      nodes: [] as NetworkNode[],
      edges: [] as NetworkEdge[]
    },
    loading: false,
    error: null as string | null,
    total: 0,
    page: 1,
    pageSize: 20
  }),

  getters: {
    hasMore: state => state.events.length < state.total,
    userEntities: state => state.entities.filter(e => true), // TODO: 根据实际逻辑判断
    communityEntities: state => state.entities
  },

  actions: {
    /**
     * 获取社区事件
     */
    async fetchEvents(userId: string, page: number = 1) {
      this.loading = true
      this.error = null
      this.page = page

      try {
        const response = await $fetch(`/api/community/events`, {
          params: {
            userId,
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
        this.error = error.message || '获取社区事件失败'
        console.error('Fetch community events error:', error)
      } finally {
        this.loading = false
      }
    },

    /**
     * 加载更多事件
     */
    async loadMoreEvents(userId: string) {
      if (!this.hasMore || this.loading) return
      await this.fetchEvents(userId, this.page + 1)
    },

    /**
     * 获取社区生命体
     */
    async fetchEntities(userId: string) {
      this.loading = true
      this.error = null

      try {
        const response = await $fetch(`/api/community/entities`, {
          params: { userId }
        })

        if (response.success) {
          this.entities = [...response.data.userEntities, ...response.data.communityEntities]
        }
      } catch (error: any) {
        this.error = error.message || '获取社区生命体失败'
        console.error('Fetch community entities error:', error)
      } finally {
        this.loading = false
      }
    },

    /**
     * 获取社区网络
     */
    async fetchNetwork(userId: string) {
      this.loading = true
      this.error = null

      try {
        const response = await $fetch(`/api/community/network`, {
          params: { userId }
        })

        if (response.success) {
          this.network = response.data
        }
      } catch (error: any) {
        this.error = error.message || '获取社区网络失败'
        console.error('Fetch community network error:', error)
      } finally {
        this.loading = false
      }
    },

    /**
     * 获取社区时间轴
     */
    async fetchTimeline(userId: string, startTime?: Date, endTime?: Date, page: number = 1) {
      this.loading = true
      this.error = null
      this.page = page

      try {
        const response = await $fetch(`/api/community/timeline`, {
          params: {
            userId,
            startTime: startTime?.toISOString(),
            endTime: endTime?.toISOString(),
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
        this.error = error.message || '获取社区时间轴失败'
        console.error('Fetch community timeline error:', error)
      } finally {
        this.loading = false
      }
    },

    /**
     * 清空数据
     */
    clear() {
      this.events = []
      this.entities = []
      this.network = { nodes: [], edges: [] }
      this.total = 0
      this.page = 1
    }
  }
})
