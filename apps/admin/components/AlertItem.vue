<template>
  <div class="flex items-start gap-4 p-4 bg-gray-800 rounded-lg border-l-4" :class="borderColor">
    <div class="flex-shrink-0 mt-0.5">
      <UIcon :name="icon" class="w-5 h-5" :class="iconColor" />
    </div>
    <div class="flex-1 min-w-0">
      <div class="flex items-center gap-2 mb-1">
        <p class="text-sm font-medium text-white">{{ alert.title }}</p>
        <UBadge :color="severityColor" variant="subtle" size="xs">
          {{ alert.severity }}
        </UBadge>
      </div>
      <p class="text-sm text-gray-400 mb-2">{{ alert.message }}</p>
      <p class="text-xs text-gray-500">{{ formatTime(alert.timestamp) }}</p>
    </div>
    <UButton
      icon="i-heroicons-x-mark"
      color="gray"
      variant="ghost"
      size="xs"
      @click="$emit('dismiss', alert.id)"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  alert: {
    id: string
    title: string
    message: string
    severity: 'critical' | 'warning' | 'info'
    timestamp: string
  }
}>()

defineEmits<{
  dismiss: [id: string]
}>()

const severityColor = computed(() => {
  switch (props.alert.severity) {
    case 'critical': return 'red'
    case 'warning': return 'yellow'
    case 'info': return 'blue'
    default: return 'gray'
  }
})

const borderColor = computed(() => {
  switch (props.alert.severity) {
    case 'critical': return 'border-red-500'
    case 'warning': return 'border-yellow-500'
    case 'info': return 'border-blue-500'
    default: return 'border-gray-500'
  }
})

const iconColor = computed(() => {
  switch (props.alert.severity) {
    case 'critical': return 'text-red-400'
    case 'warning': return 'text-yellow-400'
    case 'info': return 'text-blue-400'
    default: return 'text-gray-400'
  }
})

const icon = computed(() => {
  switch (props.alert.severity) {
    case 'critical': return 'i-heroicons-exclamation-circle-20-solid'
    case 'warning': return 'i-heroicons-exclamation-triangle-20-solid'
    case 'info': return 'i-heroicons-information-circle-20-solid'
    default: return 'i-heroicons-bell-20-solid'
  }
})

const formatTime = (timestamp: string) => {
  const date = new Date(timestamp)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const minutes = Math.floor(diff / 60000)
  
  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes}分钟前`
  
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}小时前`
  
  const days = Math.floor(hours / 24)
  return `${days}天前`
}
</script>

