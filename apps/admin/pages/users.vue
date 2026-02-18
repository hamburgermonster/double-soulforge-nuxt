<template>
  <div>
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-white mb-2">用户管理</h1>
      <p class="text-gray-400">管理平台用户和权限</p>
    </div>

    <!-- 搜索和筛选 -->
    <div class="bg-gray-900 rounded-xl p-6 border border-gray-800 mb-6">
      <div class="flex gap-4">
        <div class="flex-1">
          <UInput
            v-model="searchQuery"
            icon="i-heroicons-magnifying-glass-20-solid"
            placeholder="搜索用户..."
            size="lg"
          />
        </div>
        <UButton
          icon="i-heroicons-plus-20-solid"
          color="purple"
          size="lg"
        >
          添加用户
        </UButton>
      </div>
    </div>

    <!-- 用户列表 -->
    <div class="bg-gray-900 rounded-xl border border-gray-800">
      <UTable
        :rows="users"
        :columns="columns"
        :loading="loading"
      >
        <template #status-data="{ row }">
          <UBadge :color="row.status === 'active' ? 'green' : 'red'">
            {{ row.status === 'active' ? '活跃' : '禁用' }}
          </UBadge>
        </template>
        <template #actions-data="{ row }">
          <div class="flex gap-2">
            <UButton icon="i-heroicons-pencil-20-solid" size="xs" color="gray" />
            <UButton icon="i-heroicons-trash-20-solid" size="xs" color="red" />
          </div>
        </template>
      </UTable>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const loading = ref(false)
const searchQuery = ref('')

const columns = [
  { key: 'username', label: '用户名' },
  { key: 'email', label: '邮箱' },
  { key: 'entityCount', label: '生命体数量' },
  { key: 'status', label: '状态' },
  { key: 'createdAt', label: '注册时间' },
  { key: 'actions', label: '操作' }
]

const users = ref([])
</script>

