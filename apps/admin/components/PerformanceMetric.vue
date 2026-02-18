<template>
  <div class="bg-gray-800 rounded-lg p-4">
    <div class="flex items-center justify-between mb-3">
      <span class="text-sm text-gray-400">{{ label }}</span>
      <UBadge
        :color="statusColor"
        variant="subtle"
        size="xs"
      >
        {{ statusText }}
      </UBadge>
    </div>
    <div class="flex items-baseline gap-1">
      <span class="text-2xl font-bold text-white">{{ value }}</span>
      <span class="text-sm text-gray-400">{{ unit }}</span>
    </div>
    <div class="mt-3 h-2 bg-gray-700 rounded-full overflow-hidden">
      <div
        class="h-full transition-all duration-500"
        :class="progressColor"
        :style="{ width: `${Math.min(value, 100)}%` }"
      ></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  label: string
  value: number
  unit: string
  status: 'success' | 'warning' | 'error'
}>()

const statusColor = computed(() => {
  switch (props.status) {
    case 'success': return 'green'
    case 'warning': return 'yellow'
    case 'error': return 'red'
    default: return 'gray'
  }
})

const statusText = computed(() => {
  switch (props.status) {
    case 'success': return '正常'
    case 'warning': return '警告'
    case 'error': return '异常'
    default: return '未知'
  }
})

const progressColor = computed(() => {
  switch (props.status) {
    case 'success': return 'bg-green-500'
    case 'warning': return 'bg-yellow-500'
    case 'error': return 'bg-red-500'
    default: return 'bg-gray-500'
  }
})
</script>

