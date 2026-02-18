<template>
  <div class="bg-gray-900 rounded-xl p-6 border border-gray-800">
    <div class="flex items-start justify-between mb-4">
      <div class="w-12 h-12 rounded-lg bg-purple-600/20 flex items-center justify-center">
        <UIcon :name="icon" class="w-6 h-6 text-purple-400" />
      </div>
      <UBadge
        :color="change.startsWith('+') ? 'green' : 'red'"
        variant="subtle"
      >
        {{ change }}
      </UBadge>
    </div>
    <div v-if="loading" class="space-y-2">
      <div class="h-8 bg-gray-800 rounded animate-pulse"></div>
      <div class="h-4 bg-gray-800 rounded w-2/3 animate-pulse"></div>
    </div>
    <div v-else>
      <p class="text-3xl font-bold text-white mb-1">{{ value }}</p>
      <p class="text-sm text-gray-400">{{ label }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  label: string
  value: string
  change: string
  icon: string
  loading?: boolean
}>()
</script>

