<template>
  <div class="space-y-6">
    <!-- 头部信息 -->
    <div class="glass-card p-6">
      <div class="flex items-center justify-between mb-4">
        <div>
          <h2 class="text-2xl font-bold text-white mb-2">
            {{ report.entity.name }} 的日报
          </h2>
          <p class="text-slate-400">{{ formatDate(report.date) }}</p>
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
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div class="glass-card p-6">
        <div class="text-slate-400 text-sm mb-2">事件数</div>
        <div class="text-3xl font-bold text-white">{{ report.stats.totalEvents }}</div>
      </div>
      <div class="glass-card p-6">
        <div class="text-slate-400 text-sm mb-2">记忆数</div>
        <div class="text-3xl font-bold text-white">{{ report.stats.totalMemories }}</div>
      </div>
      <div class="glass-card p-6">
        <div class="text-slate-400 text-sm mb-2">平均情绪</div>
        <div class="text-3xl font-bold" :class="getMoodColor(report.emotionalAnalysis.averageMood)">
          {{ report.emotionalAnalysis.averageMood.toFixed(1) }}
        </div>
      </div>
    </div>

    <!-- 情绪波动图 -->
    <div class="glass-card p-6">
      <h3 class="text-xl font-bold text-white mb-4">📈 情绪波动</h3>
      <div class="h-64 bg-slate-900/50 rounded-lg p-4">
        <canvas ref="moodChart" class="w-full h-full"></canvas>
      </div>
      <div class="mt-4 grid grid-cols-3 gap-4 text-sm">
        <div>
          <span class="text-slate-400">波动性:</span>
          <span class="text-white ml-2">{{ report.emotionalAnalysis.volatility.toFixed(2) }}</span>
        </div>
        <div>
          <span class="text-slate-400">最低:</span>
          <span class="text-red-400 ml-2">{{ report.emotionalAnalysis.moodRange.min }}</span>
        </div>
        <div>
          <span class="text-slate-400">最高:</span>
          <span class="text-green-400 ml-2">{{ report.emotionalAnalysis.moodRange.max }}</span>
        </div>
      </div>
    </div>

    <!-- 事件类型分布 -->
    <div class="glass-card p-6">
      <h3 class="text-xl font-bold text-white mb-4">📊 事件类型分布</h3>
      <div class="space-y-3">
        <div v-for="(count, type) in report.stats.eventsByType" :key="type" class="flex items-center justify-between">
          <span class="text-slate-300">{{ getEventTypeLabel(type) }}</span>
          <div class="flex items-center space-x-3">
            <div class="w-32 h-2 bg-slate-700 rounded-full overflow-hidden">
              <div
                class="h-full bg-gradient-to-r from-purple-500 to-pink-500"
                :style="{ width: `${(count / report.stats.totalEvents) * 100}%` }"
              />
            </div>
            <span class="text-purple-400 font-semibold w-8 text-right">{{ count }}</span>
          </div>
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
            <span class="text-xs text-slate-500">{{ formatTime(event.timestamp) }}</span>
          </div>
          <h4 class="text-white font-semibold mb-1">{{ event.title }}</h4>
          <p class="text-slate-400 text-sm">{{ event.description }}</p>
        </div>
      </div>
    </div>

    <!-- 重要记忆 -->
    <div class="glass-card p-6">
      <h3 class="text-xl font-bold text-white mb-4">💭 重要记忆</h3>
      <div class="space-y-3">
        <div
          v-for="memory in report.memories.slice(0, 5)"
          :key="memory.id"
          class="p-4 bg-slate-800/50 rounded-lg"
        >
          <div class="flex items-center justify-between mb-2">
            <span class="text-xs px-2 py-1 bg-purple-500/20 text-purple-300 rounded">
              {{ memory.layer }}
            </span>
            <span class="text-xs text-slate-500">重要性: {{ memory.importance }}</span>
          </div>
          <p class="text-slate-300 text-sm">{{ memory.content }}</p>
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

const moodChart = ref<HTMLCanvasElement | null>(null)

onMounted(async () => {
  await nextTick()
  drawMoodChart()
})

function drawMoodChart() {
  if (!moodChart.value) return

  const canvas = moodChart.value
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  canvas.width = canvas.offsetWidth
  canvas.height = canvas.offsetHeight

  const timeline = props.report.emotionalAnalysis.timeline || []
  if (timeline.length === 0) return

  const padding = 40
  const width = canvas.width - padding * 2
  const height = canvas.height - padding * 2

  // 找出最大最小值
  const moods = timeline.map((d: any) => d.mood)
  const minMood = Math.min(...moods, -10)
  const maxMood = Math.max(...moods, 10)
  const range = maxMood - minMood || 1

  // 绘制坐标轴
  ctx.strokeStyle = '#475569'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(padding, padding)
  ctx.lineTo(padding, canvas.height - padding)
  ctx.lineTo(canvas.width - padding, canvas.height - padding)
  ctx.stroke()

  // 绘制零线
  const zeroY = padding + height - ((0 - minMood) / range) * height
  ctx.strokeStyle = '#64748b'
  ctx.setLineDash([5, 5])
  ctx.beginPath()
  ctx.moveTo(padding, zeroY)
  ctx.lineTo(canvas.width - padding, zeroY)
  ctx.stroke()
  ctx.setLineDash([])

  // 绘制折线
  ctx.strokeStyle = '#a855f7'
  ctx.lineWidth = 2
  ctx.beginPath()

  timeline.forEach((point: any, i: number) => {
    const x = padding + (i / (timeline.length - 1)) * width
    const y = padding + height - ((point.mood - minMood) / range) * height

    if (i === 0) {
      ctx.moveTo(x, y)
    } else {
      ctx.lineTo(x, y)
    }
  })

  ctx.stroke()

  // 绘制数据点
  timeline.forEach((point: any, i: number) => {
    const x = padding + (i / (timeline.length - 1)) * width
    const y = padding + height - ((point.mood - minMood) / range) * height

    ctx.fillStyle = point.mood >= 0 ? '#10b981' : '#ef4444'
    ctx.beginPath()
    ctx.arc(x, y, 4, 0, Math.PI * 2)
    ctx.fill()
  })

  // 绘制标签
  ctx.fillStyle = '#94a3b8'
  ctx.font = '12px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('时间', canvas.width / 2, canvas.height - 10)
  ctx.save()
  ctx.translate(15, canvas.height / 2)
  ctx.rotate(-Math.PI / 2)
  ctx.fillText('情绪', 0, 0)
  ctx.restore()
}

function getMoodColor(mood: number) {
  if (mood > 20) return 'text-green-400'
  if (mood > 0) return 'text-blue-400'
  if (mood > -20) return 'text-yellow-400'
  return 'text-red-400'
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

function formatTime(timestamp: string | Date) {
  const date = new Date(timestamp)
  return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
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

