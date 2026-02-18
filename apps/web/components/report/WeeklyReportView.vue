<template>
  <div class="space-y-6">
    <!-- 头部信息 -->
    <div class="glass-card p-6">
      <div class="flex items-center justify-between mb-4">
        <div>
          <h2 class="text-2xl font-bold text-white mb-2">
            {{ report.entity.name }} 的周报
          </h2>
          <p class="text-slate-400">
            {{ formatDate(report.weekRange.start) }} - {{ formatDate(report.weekRange.end) }}
          </p>
        </div>
        <button
          @click="$emit('share')"
          class="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all"
        >
          📤 分享
        </button>
      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
      <div class="glass-card p-6">
        <div class="text-slate-400 text-sm mb-2">事件数</div>
        <div class="text-3xl font-bold text-white">{{ report.stats.totalEvents }}</div>
      </div>
      <div class="glass-card p-6">
        <div class="text-slate-400 text-sm mb-2">记忆数</div>
        <div class="text-3xl font-bold text-white">{{ report.stats.totalMemories }}</div>
      </div>
      <div class="glass-card p-6">
        <div class="text-slate-400 text-sm mb-2">关系变化</div>
        <div class="text-3xl font-bold text-white">{{ report.stats.relationshipChanges }}</div>
      </div>
      <div class="glass-card p-6">
        <div class="text-slate-400 text-sm mb-2">情绪趋势</div>
        <div class="text-3xl font-bold" :class="getTrendColor(report.emotionalAnalysis.trend)">
          {{ getTrendLabel(report.emotionalAnalysis.trend) }}
        </div>
      </div>
    </div>

    <!-- 每日统计 -->
    <div class="glass-card p-6">
      <h3 class="text-xl font-bold text-white mb-4">📅 每日统计</h3>
      <div class="h-64 bg-slate-900/50 rounded-lg p-4">
        <canvas ref="dailyChart" class="w-full h-full"></canvas>
      </div>
    </div>

    <!-- 成长亮点 -->
    <div class="glass-card p-6">
      <h3 class="text-xl font-bold text-white mb-4">✨ 成长亮点</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <!-- 最活跃的一天 -->
        <div class="p-4 bg-slate-800/50 rounded-lg">
          <h4 class="text-white font-semibold mb-2">🔥 最活跃的一天</h4>
          <p class="text-slate-400 text-sm mb-1">{{ report.highlights.mostActiveDay.date }}</p>
          <p class="text-purple-400 text-2xl font-bold">{{ report.highlights.mostActiveDay.eventCount }} 个事件</p>
        </div>

        <!-- 新建关系 -->
        <div class="p-4 bg-slate-800/50 rounded-lg">
          <h4 class="text-white font-semibold mb-2">🤝 新建关系</h4>
          <p class="text-purple-400 text-2xl font-bold">{{ report.highlights.newRelationships.length }} 个</p>
          <div v-if="report.highlights.newRelationships.length > 0" class="mt-2 space-y-1">
            <p
              v-for="rel in report.highlights.newRelationships.slice(0, 3)"
              :key="rel.id"
              class="text-slate-400 text-sm"
            >
              与 {{ rel.target.name }} 成为 {{ getRelationshipTypeLabel(rel.type) }}
            </p>
          </div>
        </div>

        <!-- 关系加深 -->
        <div class="p-4 bg-slate-800/50 rounded-lg">
          <h4 class="text-white font-semibold mb-2">💪 关系加深</h4>
          <p class="text-purple-400 text-2xl font-bold">{{ report.highlights.strengthenedRelationships.length }} 个</p>
        </div>

        <!-- 重要记忆 -->
        <div class="p-4 bg-slate-800/50 rounded-lg">
          <h4 class="text-white font-semibold mb-2">💭 重要记忆</h4>
          <p class="text-purple-400 text-2xl font-bold">{{ report.highlights.topMemories.length }} 个</p>
        </div>
      </div>
    </div>

    <!-- 关键事件 -->
    <div class="glass-card p-6">
      <h3 class="text-xl font-bold text-white mb-4">⭐ 关键事件</h3>
      <div class="space-y-3">
        <div
          v-for="event in report.keyEvents"
          :key="event.id"
          class="p-4 bg-slate-800/50 rounded-lg hover:bg-slate-800 transition-all"
        >
          <div class="flex items-center space-x-2 mb-2">
            <span class="text-xs px-2 py-1 rounded" :class="getEventTypeClass(event.type)">
              {{ getEventTypeLabel(event.type) }}
            </span>
            <span class="text-xs text-slate-500">{{ formatDate(event.timestamp) }}</span>
          </div>
          <h4 class="text-white font-semibold mb-1">{{ event.title }}</h4>
          <p class="text-slate-400 text-sm">{{ event.description }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import { formatDate } from 'shared-utils'

const props = defineProps<{
  report: any
}>()

defineEmits<{
  share: []
}>()

const dailyChart = ref<HTMLCanvasElement | null>(null)

onMounted(async () => {
  await nextTick()
  drawDailyChart()
})

function drawDailyChart() {
  if (!dailyChart.value) return

  const canvas = dailyChart.value
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  canvas.width = canvas.offsetWidth
  canvas.height = canvas.offsetHeight

  const dailyStats = props.report.dailyStats || []
  if (dailyStats.length === 0) return

  const padding = 40
  const width = canvas.width - padding * 2
  const height = canvas.height - padding * 2
  const barWidth = width / dailyStats.length - 10

  // 找出最大值
  const maxEvents = Math.max(...dailyStats.map((d: any) => d.eventCount), 1)

  // 绘制坐标轴
  ctx.strokeStyle = '#475569'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(padding, padding)
  ctx.lineTo(padding, canvas.height - padding)
  ctx.lineTo(canvas.width - padding, canvas.height - padding)
  ctx.stroke()

  // 绘制柱状图
  dailyStats.forEach((day: any, i: number) => {
    const x = padding + i * (width / dailyStats.length) + 5
    const barHeight = (day.eventCount / maxEvents) * height
    const y = canvas.height - padding - barHeight

    // 柱子
    const gradient = ctx.createLinearGradient(x, y, x, canvas.height - padding)
    gradient.addColorStop(0, '#a855f7')
    gradient.addColorStop(1, '#ec4899')
    ctx.fillStyle = gradient
    ctx.fillRect(x, y, barWidth, barHeight)

    // 数值
    ctx.fillStyle = '#fff'
    ctx.font = '12px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(day.eventCount.toString(), x + barWidth / 2, y - 5)

    // 日期标签
    ctx.fillStyle = '#94a3b8'
    ctx.font = '10px sans-serif'
    const dateLabel = new Date(day.date).getDate().toString()
    ctx.fillText(dateLabel, x + barWidth / 2, canvas.height - padding + 20)
  })
}

function getTrendLabel(trend: string) {
  const labels: Record<string, string> = {
    up: '↑',
    down: '↓',
    stable: '→'
  }
  return labels[trend] || '→'
}

function getTrendColor(trend: string) {
  const colors: Record<string, string> = {
    up: 'text-green-400',
    down: 'text-red-400',
    stable: 'text-blue-400'
  }
  return colors[trend] || 'text-slate-400'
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

function getRelationshipTypeLabel(type: string) {
  const labels: Record<string, string> = {
    friend: '朋友',
    rival: '对手',
    mentor: '导师',
    mentee: '学生',
    stranger: '陌生人'
  }
  return labels[type] || type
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

