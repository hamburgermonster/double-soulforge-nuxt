import { defineStore } from 'pinia'
import type { Entity } from '@prisma/client'
import type { CreateEntityInput, UpdateEntityInput } from 'shared-types/schemas'

export const useEntityStore = defineStore('entity', {
  state: () => ({
    entities: [] as Entity[],
    currentEntity: null as Entity | null,
    loading: false,
    error: null as string | null
  }),

  getters: {
    activeEntities: state => state.entities.filter(e => e.status === 'active'),
    entityCount: state => state.entities.length
  },

  actions: {
    /**
     * 获取用户的生命体列表
     */
    async fetchEntities(userId: string) {
      this.loading = true
      this.error = null

      try {
        const response = await $fetch('/api/entity/list', {
          params: { userId }
        })

        if (response.success) {
          this.entities = response.data.items
        }
      } catch (error: any) {
        this.error = error.message || '获取生命体列表失败'
        console.error('Fetch entities error:', error)
      } finally {
        this.loading = false
      }
    },

    /**
     * 获取单个生命体详情
     */
    async fetchEntity(id: string) {
      this.loading = true
      this.error = null

      try {
        const response = await $fetch(`/api/entity/${id}`)

        if (response.success) {
          this.currentEntity = response.data.entity

          // 更新列表中的实体
          const index = this.entities.findIndex(e => e.id === id)
          if (index !== -1) {
            this.entities[index] = response.data.entity
          }
        }
      } catch (error: any) {
        this.error = error.message || '获取生命体详情失败'
        console.error('Fetch entity error:', error)
      } finally {
        this.loading = false
      }
    },

    /**
     * 创建生命体
     */
    async createEntity(data: CreateEntityInput) {
      this.loading = true
      this.error = null

      try {
        const response = await $fetch('/api/entity/create', {
          method: 'POST',
          body: data
        })

        if (response.success) {
          this.entities.push(response.data)
          this.currentEntity = response.data
          return response.data
        }
      } catch (error: any) {
        this.error = error.message || '创建生命体失败'
        console.error('Create entity error:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    /**
     * 更新生命体
     */
    async updateEntity(id: string, data: UpdateEntityInput) {
      this.loading = true
      this.error = null

      try {
        const response = await $fetch(`/api/entity/${id}`, {
          method: 'PUT',
          body: data
        })

        if (response.success) {
          // 更新列表
          const index = this.entities.findIndex(e => e.id === id)
          if (index !== -1) {
            this.entities[index] = response.data
          }

          // 更新当前实体
          if (this.currentEntity?.id === id) {
            this.currentEntity = response.data
          }

          return response.data
        }
      } catch (error: any) {
        this.error = error.message || '更新生命体失败'
        console.error('Update entity error:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    /**
     * 设置当前生命体
     */
    setCurrentEntity(entity: Entity | null) {
      this.currentEntity = entity
    },

    /**
     * 清除错误
     */
    clearError() {
      this.error = null
    }
  }
})
