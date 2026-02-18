<template>
  <div>
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-white mb-2">生命体管理</h1>
      <p class="text-gray-400">查看和管理所有生命体</p>
    </div>

    <!-- 搜索和筛选 -->
    <div class="bg-gray-900 rounded-xl p-6 border border-gray-800 mb-6">
      <div class="flex gap-4">
        <div class="flex-1">
          <UInput
            v-model="searchQuery"
            icon="i-heroicons-magnifying-glass-20-solid"
            placeholder="搜索生命体..."
            size="lg"
          />
        </div>
        <USelectMenu
          v-model="statusFilter"
          :options="statusOptions"
          placeholder="状态筛选"
          size="lg"
        />
      </div>
    </div>

    <!-- 生命体列表 -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div
        v-for="entity in entities"
        :key="entity.id"
        class="bg-gray-900 rounded-xl p-6 border border-gray-800 hover:border-purple-600 transition-colors"
      >
        <div class="flex items-start justify-between mb-4">
          <div>
            <h3 class="text-lg font-semibold text-white mb-1">{{ entity.name }}</h3>
            <p class="text-sm text-gray-400">{{ entity.archetype }}</p>
          </div>
          <UBadge :color="entity.status === 'active' ? 'green' : 'gray'">
            {{ entity.status }}
          </UBadge>
        </div>
        <div class="space-y-2 text-sm">
          <div class="flex justify-between">
            <span class="text-gray-400">所有者</span>
            <span class="text-white">{{ entity.ownerName }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-400">事件数</span>
            <span class="text-white">{{ entity.eventCount }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-400">创建时间</span>
            <span class="text-white">{{ formatDate(entity.createdAt) }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const searchQuery = ref('')
const statusFilter = ref('all')

const statusOptions = [
  { label: '全部', value: 'all' },
  { label: '活跃', value: 'active' },
  { label: '休眠', value: 'dormant' },
  { label: '已删除', value: 'deleted' }
]

const entities = ref([])

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('zh-CN')
}
</script>

