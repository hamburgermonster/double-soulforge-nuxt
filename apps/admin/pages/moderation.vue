<template>
  <div>
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-white mb-2">内容审核</h1>
      <p class="text-gray-400">审核用户生成的内容，确保社区健康</p>
    </div>

    <!-- 统计卡片 -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
      <div class="bg-gray-900 rounded-xl p-6 border border-gray-800">
        <div class="flex items-center justify-between mb-2">
          <span class="text-gray-400">待审核</span>
          <UBadge color="yellow" variant="solid">{{ stats.pending }}</UBadge>
        </div>
        <p class="text-2xl font-bold text-white">{{ stats.pending }}</p>
      </div>
      <div class="bg-gray-900 rounded-xl p-6 border border-gray-800">
        <div class="flex items-center justify-between mb-2">
          <span class="text-gray-400">已通过</span>
          <UBadge color="green" variant="solid">{{ stats.approved }}</UBadge>
        </div>
        <p class="text-2xl font-bold text-white">{{ stats.approved }}</p>
      </div>
      <div class="bg-gray-900 rounded-xl p-6 border border-gray-800">
        <div class="flex items-center justify-between mb-2">
          <span class="text-gray-400">已拒绝</span>
          <UBadge color="red" variant="solid">{{ stats.rejected }}</UBadge>
        </div>
        <p class="text-2xl font-bold text-white">{{ stats.rejected }}</p>
      </div>
      <div class="bg-gray-900 rounded-xl p-6 border border-gray-800">
        <div class="flex items-center justify-between mb-2">
          <span class="text-gray-400">用户举报</span>
          <UBadge color="orange" variant="solid">{{ stats.reported }}</UBadge>
        </div>
        <p class="text-2xl font-bold text-white">{{ stats.reported }}</p>
      </div>
    </div>

    <!-- 筛选和搜索 -->
    <div class="bg-gray-900 rounded-xl p-6 border border-gray-800 mb-6">
      <div class="flex flex-col md:flex-row gap-4">
        <div class="flex-1">
          <UInput
            v-model="searchQuery"
            icon="i-heroicons-magnifying-glass"
            placeholder="搜索内容..."
            size="lg"
          />
        </div>
        <USelectMenu
          v-model="selectedStatus"
          :options="statusOptions"
          placeholder="状态筛选"
          size="lg"
        />
        <USelectMenu
          v-model="selectedType"
          :options="typeOptions"
          placeholder="类型筛选"
          size="lg"
        />
      </div>
    </div>

    <!-- 审核队列 -->
    <div class="bg-gray-900 rounded-xl border border-gray-800">
      <div class="p-6 border-b border-gray-800">
        <h3 class="text-lg font-semibold text-white">审核队列</h3>
      </div>
      
      <div v-if="loading" class="p-8 text-center">
        <UIcon name="i-heroicons-arrow-path-20-solid" class="w-8 h-8 text-gray-600 animate-spin mx-auto" />
      </div>
      
      <div v-else-if="filteredItems.length === 0" class="p-8 text-center text-gray-500">
        <UIcon name="i-heroicons-inbox-20-solid" class="w-12 h-12 mx-auto mb-2" />
        <p>暂无待审核内容</p>
      </div>

      <div v-else class="divide-y divide-gray-800">
        <ModerationItem
          v-for="item in filteredItems"
          :key="item.id"
          :item="item"
          @approve="handleApprove"
          @reject="handleReject"
        />
      </div>

      <!-- 分页 -->
      <div v-if="filteredItems.length > 0" class="p-6 border-t border-gray-800 flex justify-between items-center">
        <p class="text-sm text-gray-400">
          显示 {{ (currentPage - 1) * pageSize + 1 }} - {{ Math.min(currentPage * pageSize, filteredItems.length) }} 
          / 共 {{ filteredItems.length }} 条
        </p>
        <div class="flex gap-2">
          <UButton
            icon="i-heroicons-chevron-left-20-solid"
            color="gray"
            :disabled="currentPage === 1"
            @click="currentPage--"
          />
          <UButton
            icon="i-heroicons-chevron-right-20-solid"
            color="gray"
            :disabled="currentPage * pageSize >= filteredItems.length"
            @click="currentPage++"
          />
        </div>
      </div>
    </div>

    <!-- 敏感词管理 -->
    <div class="bg-gray-900 rounded-xl p-6 border border-gray-800 mt-6">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-lg font-semibold text-white">敏感词管理</h3>
        <UButton
          icon="i-heroicons-plus-20-solid"
          color="purple"
          @click="showAddKeywordModal = true"
        >
          添加敏感词
        </UButton>
      </div>
      <div class="flex flex-wrap gap-2">
        <UBadge
          v-for="keyword in sensitiveKeywords"
          :key="keyword"
          color="red"
          variant="subtle"
          size="lg"
        >
          {{ keyword }}
          <UButton
            icon="i-heroicons-x-mark-20-solid"
            color="red"
            variant="ghost"
            size="2xs"
            class="ml-2"
            @click="removeKeyword(keyword)"
          />
        </UBadge>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

const loading = ref(true)
const searchQuery = ref('')
const selectedStatus = ref('pending')
const selectedType = ref('all')
const currentPage = ref(1)
const pageSize = 10
const showAddKeywordModal = ref(false)

const statusOptions = [
  { label: '待审核', value: 'pending' },
  { label: '已通过', value: 'approved' },
  { label: '已拒绝', value: 'rejected' },
  { label: '全部', value: 'all' }
]

const typeOptions = [
  { label: '全部类型', value: 'all' },
  { label: '生命体名称', value: 'entity_name' },
  { label: '事件内容', value: 'event_content' },
  { label: '记忆内容', value: 'memory_content' },
  { label: '用户举报', value: 'user_report' }
]

const stats = ref({
  pending: 0,
  approved: 0,
  rejected: 0,
  reported: 0
})

const items = ref<any[]>([])
const sensitiveKeywords = ref<string[]>([])

const filteredItems = computed(() => {
  let result = items.value

  if (selectedStatus.value !== 'all') {
    result = result.filter(item => item.status === selectedStatus.value)
  }

  if (selectedType.value !== 'all') {
    result = result.filter(item => item.type === selectedType.value)
  }

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(item => 
      item.content.toLowerCase().includes(query) ||
      item.reason?.toLowerCase().includes(query)
    )
  }

  return result
})

const handleApprove = async (id: string) => {
  try {
    await $fetch(`/api/admin/moderation/${id}/approve`, { method: 'POST' })
    const item = items.value.find(i => i.id === id)
    if (item) {
      item.status = 'approved'
      stats.value.pending--
      stats.value.approved++
    }
  } catch (error) {
    console.error('Failed to approve:', error)
  }
}

const handleReject = async (id: string, reason: string) => {
  try {
    await $fetch(`/api/admin/moderation/${id}/reject`, {
      method: 'POST',
      body: { reason }
    })
    const item = items.value.find(i => i.id === id)
    if (item) {
      item.status = 'rejected'
      item.rejectReason = reason
      stats.value.pending--
      stats.value.rejected++
    }
  } catch (error) {
    console.error('Failed to reject:', error)
  }
}

const removeKeyword = async (keyword: string) => {
  try {
    await $fetch('/api/admin/moderation/keywords', {
      method: 'DELETE',
      body: { keyword }
    })
    sensitiveKeywords.value = sensitiveKeywords.value.filter(k => k !== keyword)
  } catch (error) {
    console.error('Failed to remove keyword:', error)
  }
}

const fetchModerationData = async () => {
  try {
    const response = await $fetch('/api/admin/moderation')
    stats.value = response.stats
    items.value = response.items
    sensitiveKeywords.value = response.keywords
  } catch (error) {
    console.error('Failed to fetch moderation data:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchModerationData()
})
</script>

