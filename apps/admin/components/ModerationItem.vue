<template>
  <div class="p-4 hover:bg-gray-800/50 transition-colors">
    <div class="flex items-start gap-4">
      <div class="flex-shrink-0">
        <div class="w-12 h-12 rounded-lg bg-purple-600/20 flex items-center justify-center">
          <UIcon :name="typeIcon" class="w-6 h-6 text-purple-400" />
        </div>
      </div>

      <div class="flex-1 min-w-0">
        <div class="flex items-center gap-2 mb-2">
          <UBadge :color="typeColor" variant="subtle" size="xs">
            {{ typeLabel }}
          </UBadge>
          <UBadge v-if="item.flagged" color="red" variant="solid" size="xs">
            <UIcon name="i-heroicons-flag-20-solid" class="w-3 h-3 mr-1" />
            已标记
          </UBadge>
          <span class="text-xs text-gray-500">{{ formatTime(item.createdAt) }}</span>
        </div>

        <div class="mb-3">
          <p class="text-sm text-white mb-1">{{ item.content }}</p>
          <p v-if="item.reason" class="text-xs text-gray-400">
            <span class="text-yellow-400">原因：</span>{{ item.reason }}
          </p>
        </div>

        <div class="flex items-center gap-2 text-xs text-gray-400">
          <span>来源：{{ item.source }}</span>
          <span>•</span>
          <span>用户ID：{{ item.userId }}</span>
          <span v-if="item.reportCount" class="text-red-400">
            • {{ item.reportCount }} 次举报
          </span>
        </div>
      </div>

      <div class="flex-shrink-0 flex gap-2">
        <UButton
          v-if="item.status === 'pending'"
          icon="i-heroicons-check-20-solid"
          color="green"
          size="sm"
          @click="$emit('approve', item.id)"
        >
          通过
        </UButton>
        <UButton
          v-if="item.status === 'pending'"
          icon="i-heroicons-x-mark-20-solid"
          color="red"
          size="sm"
          @click="showRejectModal = true"
        >
          拒绝
        </UButton>
        <UBadge v-else :color="statusColor" variant="solid">
          {{ statusLabel }}
        </UBadge>
      </div>
    </div>

    <!-- 拒绝原因模态框 -->
    <UModal v-model="showRejectModal">
      <div class="p-6">
        <h3 class="text-lg font-semibold text-white mb-4">拒绝原因</h3>
        <UTextarea
          v-model="rejectReason"
          placeholder="请输入拒绝原因..."
          :rows="4"
          class="mb-4"
        />
        <div class="flex justify-end gap-2">
          <UButton color="gray" @click="showRejectModal = false">取消</UButton>
          <UButton color="red" @click="handleReject">确认拒绝</UButton>
        </div>
      </div>
    </UModal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

const props = defineProps<{
  item: {
    id: string
    type: string
    content: string
    reason?: string
    source: string
    userId: string
    status: 'pending' | 'approved' | 'rejected'
    flagged?: boolean
    reportCount?: number
    createdAt: string
  }
}>()

const emit = defineEmits<{
  approve: [id: string]
  reject: [id: string, reason: string]
}>()

const showRejectModal = ref(false)
const rejectReason = ref('')

const typeIcon = computed(() => {
  switch (props.item.type) {
    case 'entity_name': return 'i-heroicons-cube-20-solid'
    case 'event_content': return 'i-heroicons-bolt-20-solid'
    case 'memory_content': return 'i-heroicons-light-bulb-20-solid'
    case 'user_report': return 'i-heroicons-flag-20-solid'
    default: return 'i-heroicons-document-text-20-solid'
  }
})

const typeLabel = computed(() => {
  switch (props.item.type) {
    case 'entity_name': return '生命体名称'
    case 'event_content': return '事件内容'
    case 'memory_content': return '记忆内容'
    case 'user_report': return '用户举报'
    default: return '其他'
  }
})

const typeColor = computed(() => {
  switch (props.item.type) {
    case 'entity_name': return 'purple'
    case 'event_content': return 'blue'
    case 'memory_content': return 'yellow'
    case 'user_report': return 'red'
    default: return 'gray'
  }
})

const statusColor = computed(() => {
  switch (props.item.status) {
    case 'approved': return 'green'
    case 'rejected': return 'red'
    default: return 'yellow'
  }
})

const statusLabel = computed(() => {
  switch (props.item.status) {
    case 'approved': return '已通过'
    case 'rejected': return '已拒绝'
    default: return '待审核'
  }
})

const formatTime = (timestamp: string) => {
  const date = new Date(timestamp)
  return date.toLocaleString('zh-CN')
}

const handleReject = () => {
  emit('reject', props.item.id, rejectReason.value)
  showRejectModal.value = false
  rejectReason.value = ''
}
</script>

