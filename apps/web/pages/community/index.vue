<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 py-8">
    <div class="container mx-auto px-4">
      <!-- 头部 -->
      <div class="glass-card p-6 mb-6">
        <h1 class="text-3xl font-bold text-white mb-2">🌐 社区观察镜</h1>
        <p class="text-slate-400">观察虚拟社区中生命体的活动和互动</p>
      </div>

      <!-- 标签页 -->
      <div class="flex space-x-2 mb-6">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          @click="activeTab = tab.id"
          class="px-6 py-3 rounded-lg transition-all"
          :class="
            activeTab === tab.id
              ? 'bg-purple-500 text-white'
              : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
          "
        >
          {{ tab.label }}
        </button>
      </div>

      <!-- 加载状态 -->
      <div v-if="communityStore.loading" class="text-center py-20">
        <div class="text-purple-400 text-xl">加载中...</div>
      </div>

      <!-- 异步观察系统 -->
      <div v-else-if="activeTab === 'timeline'" class="space-y-6">
        <div class="glass-card p-6">
          <h2 class="text-xl font-bold text-white mb-4">📜 行为日志时间轴</h2>

          <div class="space-y-4">
            <div
              v-for="event in communityStore.events"
              :key="event.id"
              class="p-4 bg-slate-800/50 rounded-lg hover:bg-slate-800 transition-all"
            >
              <div class="flex items-start space-x-4">
                <!-- 时间轴节点 -->
                <div class="flex flex-col items-center">
                  <div class="w-3 h-3 rounded-full bg-purple-500"></div>
                  <div class="w-0.5 h-full bg-slate-700 mt-2"></div>
                </div>

                <!-- 事件内容 -->
                <div class="flex-1">
                  <div class="flex items-center space-x-2 mb-2">
                    <span class="text-xs px-2 py-1 rounded" :class="getEventTypeClass(event.type)">
                      {{ getEventTypeLabel(event.type) }}
                    </span>
                    <span class="text-xs text-slate-500">{{ formatDate(event.timestamp) }}</span>
                    <span v-if="event.entity" class="text-xs text-purple-400">
                      {{ event.entity.name }}
                    </span>
                  </div>

                  <h3 class="text-white font-semibold mb-2">{{ event.title }}</h3>
                  <p class="text-slate-400 text-sm mb-3">{{ event.description }}</p>

                  <!-- 插画占位符 -->
                  <div
                    class="w-full h-32 bg-slate-700/50 rounded-lg flex items-center justify-center mb-3"
                  >
                    <span class="text-4xl">{{ getEventIcon(event.type) }}</span>
                  </div>

                  <!-- 参与者 -->
                  <div
                    v-if="
                      event.participants &&
                      Array.isArray(event.participants) &&
                      event.participants.length > 0
                    "
                    class="flex items-center space-x-2 text-xs text-slate-400"
                  >
                    <span>参与者:</span>
                    <span
                      v-for="(participant, idx) in event.participants"
                      :key="idx"
                      class="px-2 py-1 bg-slate-700 rounded"
                    >
                      {{ participant }}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <!-- 加载更多 -->
            <button
              v-if="communityStore.hasMore"
              @click="loadMore"
              class="w-full py-3 text-purple-400 hover:text-purple-300 transition-all"
            >
              加载更多
            </button>

            <!-- 空状态 -->
            <div v-if="communityStore.events.length === 0" class="text-center py-20 text-slate-400">
              暂无事件
            </div>
          </div>
        </div>
      </div>

      <!-- 社交图谱 -->
      <div v-else-if="activeTab === 'network'" class="space-y-6">
        <div class="glass-card p-6">
          <h2 class="text-xl font-bold text-white mb-4">🕸️ 社交图谱</h2>

          <div class="mb-4 flex items-center space-x-4 text-sm">
            <div class="flex items-center space-x-2">
              <div class="w-4 h-4 rounded-full bg-purple-500"></div>
              <span class="text-slate-400">你的生命体</span>
            </div>
            <div class="flex items-center space-x-2">
              <div class="w-4 h-4 rounded-full bg-slate-600"></div>
              <span class="text-slate-400">社区生命体</span>
            </div>
          </div>

          <!-- 图谱容器 -->
          <div
            ref="networkContainer"
            class="w-full h-[600px] bg-slate-900/50 rounded-lg border border-slate-700"
          >
            <canvas ref="networkCanvas" class="w-full h-full"></canvas>
          </div>

          <!-- 图例 -->
          <div class="mt-4 grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
            <div
              v-for="type in relationshipTypes"
              :key="type.value"
              class="flex items-center space-x-2"
            >
              <div class="w-3 h-3 rounded" :style="{ backgroundColor: type.color }"></div>
              <span class="text-slate-400">{{ type.label }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 事件剧场 -->
      <div v-else-if="activeTab === 'theater'" class="space-y-6">
        <div class="glass-card p-6">
          <h2 class="text-xl font-bold text-white mb-4">🎭 事件剧场</h2>

          <div class="space-y-6">
            <div
              v-for="event in keyEvents"
              :key="event.id"
              class="p-6 bg-slate-800/50 rounded-lg hover:bg-slate-800 transition-all"
            >
              <!-- 视觉小说风格 -->
              <div class="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-6">
                <!-- 插画区域 -->
                <div
                  class="w-full md:w-48 h-48 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-lg flex items-center justify-center flex-shrink-0"
                >
                  <span class="text-6xl">{{ getEventIcon(event.type) }}</span>
                </div>

                <!-- 文本区域 -->
                <div class="flex-1">
                  <div class="flex items-center justify-between mb-3">
                    <div class="flex items-center space-x-2">
                      <span
                        class="text-xs px-2 py-1 rounded"
                        :class="getEventTypeClass(event.type)"
                      >
                        {{ getEventTypeLabel(event.type) }}
                      </span>
                      <span class="text-xs text-slate-500">{{ formatDate(event.timestamp) }}</span>
                    </div>
                    <div class="flex space-x-2">
                      <button
                        @click="shareEvent(event)"
                        class="px-3 py-1 text-xs bg-purple-500/20 text-purple-300 rounded hover:bg-purple-500/30 transition-all"
                      >
                        分享
                      </button>
                      <button
                        @click="replayEvent(event)"
                        class="px-3 py-1 text-xs bg-blue-500/20 text-blue-300 rounded hover:bg-blue-500/30 transition-all"
                      >
                        回放
                      </button>
                    </div>
                  </div>

                  <h3 class="text-xl font-bold text-white mb-3">{{ event.title }}</h3>

                  <!-- 视觉小说风格文本 -->
                  <div class="space-y-3">
                    <p class="text-slate-300 leading-relaxed">{{ event.description }}</p>

                    <!-- 对话风格（如果有参与者） -->
                    <div
                      v-if="
                        event.participants &&
                        Array.isArray(event.participants) &&
                        event.participants.length > 0
                      "
                      class="space-y-2 mt-4"
                    >
                      <div
                        v-for="(participant, idx) in event.participants"
                        :key="idx"
                        class="p-3 bg-slate-700/50 rounded-lg border-l-4 border-purple-500"
                      >
                        <span class="text-purple-400 font-semibold">{{ participant }}:</span>
                        <span class="text-slate-300 ml-2">"..."</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 空状态 -->
            <div v-if="keyEvents.length === 0" class="text-center py-20 text-slate-400">
              暂无关键事件
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { useCommunityStore } from '~/stores/community'
import { formatDate } from 'shared-utils'

const communityStore = useCommunityStore()

const activeTab = ref<'timeline' | 'network' | 'theater'>('timeline')
const networkContainer = ref<HTMLElement | null>(null)
const networkCanvas = ref<HTMLCanvasElement | null>(null)

const tabs = [
  { id: 'timeline', label: '📜 时间轴' },
  { id: 'network', label: '🕸️ 社交图谱' },
  { id: 'theater', label: '🎭 事件剧场' }
]

const relationshipTypes = [
  { value: 'friend', label: '朋友', color: '#10b981' },
  { value: 'rival', label: '对手', color: '#ef4444' },
  { value: 'mentor', label: '导师', color: '#3b82f6' },
  { value: 'mentee', label: '学生', color: '#8b5cf6' },
  { value: 'stranger', label: '陌生人', color: '#6b7280' }
]

// 关键事件（重要性高的事件）
const keyEvents = computed(() => {
  return communityStore.events
    .filter(e => {
      // 筛选重要事件：成就、冲突、学习等
      return (
        ['achievement', 'conflict', 'learning'].includes(e.type) ||
        (e.metadata as any)?.importance > 70
      )
    })
    .slice(0, 10)
})

onMounted(async () => {
  const userId = 'test-user-id' // TODO: 从认证系统获取

  // 根据当前标签页加载数据
  if (activeTab.value === 'timeline') {
    await communityStore.fetchEvents(userId)
  } else if (activeTab.value === 'network') {
    await Promise.all([communityStore.fetchNetwork(userId), communityStore.fetchEntities(userId)])
    await nextTick()
    drawNetwork()
  } else if (activeTab.value === 'theater') {
    await communityStore.fetchEvents(userId)
  }
})

// 监听标签页切换
watch(activeTab, async newTab => {
  const userId = 'test-user-id'

  if (newTab === 'timeline') {
    await communityStore.fetchEvents(userId)
  } else if (newTab === 'network') {
    await Promise.all([communityStore.fetchNetwork(userId), communityStore.fetchEntities(userId)])
    await nextTick()
    drawNetwork()
  } else if (newTab === 'theater') {
    await communityStore.fetchEvents(userId)
  }
})

async function loadMore() {
  const userId = 'test-user-id'
  await communityStore.loadMoreEvents(userId)
}

function getEventTypeLabel(type: string) {
  const labels: Record<string, string> = {
    social: '社交',
    learning: '学习',
    conflict: '冲突',
    achievement: '成就',
    random: '随机'
  }
  return labels[type] || type
}

function getEventTypeClass(type: string) {
  const classes: Record<string, string> = {
    social: 'bg-blue-500/20 text-blue-300',
    learning: 'bg-green-500/20 text-green-300',
    conflict: 'bg-red-500/20 text-red-300',
    achievement: 'bg-yellow-500/20 text-yellow-300',
    random: 'bg-purple-500/20 text-purple-300'
  }
  return classes[type] || 'bg-slate-500/20 text-slate-300'
}

function getEventIcon(type: string) {
  const icons: Record<string, string> = {
    social: '💬',
    learning: '📚',
    conflict: '⚔️',
    achievement: '🏆',
    random: '✨'
  }
  return icons[type] || '📝'
}

// 绘制社交图谱
function drawNetwork() {
  if (!networkCanvas.value || !networkContainer.value) return

  const canvas = networkCanvas.value
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  // 设置画布大小
  canvas.width = networkContainer.value.clientWidth
  canvas.height = networkContainer.value.clientHeight

  const nodes = communityStore.network.nodes
  const edges = communityStore.network.edges

  if (nodes.length === 0) return

  // 清空画布
  ctx.clearRect(0, 0, canvas.width, canvas.height)

  // 计算节点位置（简单的力导向布局）
  const nodePositions = new Map<string, { x: number; y: number; vx: number; vy: number }>()

  // 初始化位置
  nodes.forEach((node, idx) => {
    const angle = (idx / nodes.length) * Math.PI * 2
    const radius = Math.min(canvas.width, canvas.height) * 0.3
    nodePositions.set(node.id, {
      x: canvas.width / 2 + Math.cos(angle) * radius,
      y: canvas.height / 2 + Math.sin(angle) * radius,
      vx: 0,
      vy: 0
    })
  })

  // 简单的力导向算法迭代
  for (let iter = 0; iter < 50; iter++) {
    nodes.forEach(node => {
      const pos = nodePositions.get(node.id)!
      let fx = 0,
        fy = 0

      // 斥力（所有节点之间）
      nodes.forEach(other => {
        if (node.id === other.id) return
        const otherPos = nodePositions.get(other.id)!
        const dx = pos.x - otherPos.x
        const dy = pos.y - otherPos.y
        const dist = Math.sqrt(dx * dx + dy * dy) || 1
        const force = 1000 / (dist * dist)
        fx += (dx / dist) * force
        fy += (dy / dist) * force
      })

      // 引力（连接的节点）
      edges.forEach(edge => {
        if (edge.from === node.id) {
          const targetPos = nodePositions.get(edge.to)!
          const dx = targetPos.x - pos.x
          const dy = targetPos.y - pos.y
          const dist = Math.sqrt(dx * dx + dy * dy) || 1
          const force = dist * 0.01
          fx += (dx / dist) * force
          fy += (dy / dist) * force
        }
      })

      pos.vx = (pos.vx + fx) * 0.9
      pos.vy = (pos.vy + fy) * 0.9
      pos.x += pos.vx
      pos.y += pos.vy

      // 边界约束
      pos.x = Math.max(50, Math.min(canvas.width - 50, pos.x))
      pos.y = Math.max(50, Math.min(canvas.height - 50, pos.y))
    })
  }

  // 绘制边
  edges.forEach(edge => {
    const fromPos = nodePositions.get(edge.from)
    const toPos = nodePositions.get(edge.to)
    if (!fromPos || !toPos) return

    const type = relationshipTypes.find(t => t.value === edge.type)
    ctx.strokeStyle = type?.color || '#6b7280'
    ctx.lineWidth = Math.max(1, edge.strength / 20)
    ctx.beginPath()
    ctx.moveTo(fromPos.x, fromPos.y)
    ctx.lineTo(toPos.x, toPos.y)
    ctx.stroke()
  })

  // 绘制节点
  nodes.forEach(node => {
    const pos = nodePositions.get(node.id)!

    // 节点圆圈
    ctx.beginPath()
    ctx.arc(pos.x, pos.y, node.isUserEntity ? 15 : 10, 0, Math.PI * 2)
    ctx.fillStyle = node.isUserEntity ? '#a855f7' : '#475569'
    ctx.fill()
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 2
    ctx.stroke()

    // 节点标签
    ctx.fillStyle = '#fff'
    ctx.font = '12px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(node.label, pos.x, pos.y + 25)
  })
}

function shareEvent(event: any) {
  // TODO: 实现分享功能
  const url = `${window.location.origin}/community/event/${event.id}`
  navigator.clipboard.writeText(url).then(() => {
    alert('链接已复制到剪贴板')
  })
}

function replayEvent(event: any) {
  // TODO: 实现回放功能
  alert('回放功能开发中...')
}
</script>

<style scoped>
.glass-card {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
}
</style>
