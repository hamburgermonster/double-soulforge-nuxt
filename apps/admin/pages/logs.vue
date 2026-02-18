<template>
  <div>
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-white mb-2">系统日志</h1>
      <p class="text-gray-400">查看系统运行日志和错误记录</p>
    </div>

    <!-- 筛选 -->
    <div class="bg-gray-900 rounded-xl p-6 border border-gray-800 mb-6">
      <div class="flex gap-4">
        <USelectMenu
          v-model="levelFilter"
          :options="levelOptions"
          placeholder="日志级别"
          size="lg"
        />
        <USelectMenu
          v-model="sourceFilter"
          :options="sourceOptions"
          placeholder="日志来源"
          size="lg"
        />
        <div class="flex-1"></div>
        <UButton
          icon="i-heroicons-arrow-path-20-solid"
          color="gray"
          size="lg"
          @click="fetchLogs"
        >
          刷新
        </UButton>
      </div>
    </div>

    <!-- 日志列表 -->
    <div class="bg-gray-900 rounded-xl border border-gray-800">
      <div class="divide-y divide-gray-800 max-h-[600px] overflow-y-auto">
        <div
          v-for="log in logs"
          :key="log.id"
          class="p-4 hover:bg-gray-800/50 transition-colors"
        >
          <div class="flex items-start gap-4">
            <UBadge :color="getLevelColor(log.level)" variant="subtle">
              {{ log.level }}
            </UBadge>
            <div class="flex-1 min-w-0">
              <p class="text-sm text-white mb-1">{{ log.message }}</p>
              <div class="flex items-center gap-4 text-xs text-gray-400">
                <span>{{ log.source }}</span>
                <span>•</span>
                <span>{{ formatTime(log.timestamp) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const levelFilter = ref('all')
const sourceFilter = ref('all')

const levelOptions = [
  { label: '全部', value: 'all' },
  { label: 'INFO', value: 'info' },
  { label: 'WARN', value: 'warn' },
  { label: 'ERROR', value: 'error' }
]

const sourceOptions = [
  { label: '全部', value: 'all' },
  { label: 'API', value: 'api' },
  { label: 'Worker', value: 'worker' },
  { label: 'Database', value: 'database' }
]

const logs = ref([])

const getLevelColor = (level: string) => {
  switch (level) {
    case 'info': return 'blue'
    case 'warn': return 'yellow'
    case 'error': return 'red'
    default: return 'gray'
  }
}

const formatTime = (timestamp: string) => {
  return new Date(timestamp).toLocaleString('zh-CN')
}

const fetchLogs = () => {
  // 获取日志数据
}
</script>

