<template>
  <div class="space-y-6">
    <!-- 头部信息 -->
    <div class="glass-card p-8 text-center">
      <h2 class="text-4xl font-bold text-white mb-4">
        {{ report.entity.name }} 的 {{ report.year }} 年度回忆录
      </h2>
      <p class="text-slate-400 mb-6">
        从 {{ formatDate(report.entity.createdAt) }} 开始的精彩旅程
      </p>
      <button
        @click="$emit('share')"
        class="px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all text-lg font-semibold"
      >
        📤 分享年度回忆录
      </button>
    </div>

    <!-- 年度统计 -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div class="glass-card p-6 text-center">
        <div class="text-5xl mb-3">📝</div>
        <div class="text-slate-400 text-sm mb-2">总事件数</div>
        <div class="text-4xl font-bold text-white">{{ report.stats.totalEvents }}</div>
      </div>
      <div class="glass-card p-6 text-center">
        <div class="text-5xl mb-3">💭</div>
        <div class="text-slate-400 text-sm mb-2">总记忆数</div>
        <div class="text-4xl font-bold text-white">{{ report.stats.totalMemories }}</div>
      </div>
      <div class="glass-card p-6 text-center">
        <div class="text-5xl mb-3">🤝</div>
        <div class="text-slate-400 text-sm mb-2">总关系数</div>
        <div class="text-4xl font-bold text-white">{{ report.stats.totalRelationships }}</div>
      </div>
    </div>

    <!-- 月度趋势 -->
    <div class="glass-card p-6">
      <h3 class="text-2xl font-bold text-white mb-4">📊 月度活跃趋势</h3>
      <div class="h-80 bg-slate-900/50 rounded-lg p-4">
        <canvas ref="monthlyChart" class="w-full h-full"></canvas>
      </div>
    </div>

    <!-- 情绪分析 -->
    <div class="glass-card p-6">
      <h3 class="text-2xl font-bold text-white mb-4">😊 情绪分析</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div class="h-64 bg-slate-900/50 rounded-lg p-4">
          <canvas ref="emotionChart" class="w-full h-full"></canvas>
        </div>
        <div class="space-y-4">
          <div class="p-4 bg-slate-800/50 rounded-lg">
            <div class="text-slate-400 text-sm mb-1">平均情绪</div>
            <div class="text-3xl font-bold" :class="getMoodColor(report.emotionalAnalysis.averageMood)">
              {{ report.emotionalAnalysis.averageMood.toFixed(1) }}
            </div>
          </div>
          <div class="p-4 bg-slate-800/50 rounded-lg">
            <div class="text-slate-400 text-sm mb-1">情绪波动性</div>
            <div class="text-3xl font-bold text-white">
              {{ report.emotionalAnalysis.volatility.toFixed(2) }}
            </div>
          </div>
          <div class="p-4 bg-slate-800/50 rounded-lg">
            <div class="text-slate-400 text-sm mb-1">情绪范围</div>
            <div class="flex items-center space-x-4">
              <div>
                <span class="text-red-400 text-xl font-bold">{{ report.emotionalAnalysis.moodRange.min }}</span>
                <span class="text-slate-400 text-sm ml-1">最低</span>
              </div>
              <div class="text-slate-600">→</div>
              <div>
                <span class="text-green-400 text-xl font-bold">{{ report.emotionalAnalysis.moodRange.max }}</span>
                <span class="text-slate-400 text-sm ml-1">最高</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 成长里程碑 -->
    <div class="glass-card p-6">
      <h3 class="text-2xl font-bold text-white mb-4">🎯 成长里程碑</h3>
      <div class="space-y-4">
        <div
          v-for="milestone in report.milestones"
          :key="milestone.type"
          class="p-6 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-lg border border-purple-500/20"
        >
          <div class="flex items-start space-x-4">
            <div class="text-4xl">{{ getMilestoneIcon(milestone.type) }}</div>
            <div class="flex-1">
              <h4 class="text-xl font-bold text-white mb-2">{{ milestone.title }}</h4>
              <p class="text-slate-300 mb-2">{{ milestone.description }}</p>
              <p class="text-slate-500 text-sm">{{ formatDate(milestone.timestamp) }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 高光时刻 -->
    <div class="glass-card p-6">
      <h3 class="text-2xl font-bold text-white mb-4">✨ 高光时刻 Top 10</h3>
      <div class="space-y-3">
        <div
          v-for="(event, index) in report.highlights.slice(0, 10)"
          :key="event.id"
          class="p-4 bg-slate-800/50 rounded-lg hover:bg-slate-800 transition-all"
        >
          <div class="flex items-start space-x-4">
            <div class="text-2xl font-bold text-purple-400">{{ index + 1 }}</div>
            <div class="flex-1">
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
    </div>

    <!-- 性格变化 -->
    <div class="glass-card p-6">
      <h3 class="text-2xl font-bold text-white mb-4">🎭 性格变化</h3>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div class="p-4 bg-slate-800/50 rounded-lg text-center">
          <div class="text-slate-400 text-sm mb-1">总变化次数</div>
          <div class="text-3xl font-bold text-white">{{ report.personalityChanges.totalChanges }}</div>
        </div>
        <div class="p-4 bg-slate-800/50 rounded-lg col-span-2">
          <div class="text-slate-400 text-sm mb-3">变化最大的特质</div>
          <div class="space-y-2">
            <div
              v-for="change in report.personalityChanges.mostChanged"
              :key="change.trait"
              class="flex items-center justify-between"
            >
              <span class="text-white">{{ getPersonalityLabel(change.trait) }}</span>
              <span class="font-bold" :class="change.change > 0 ? 'text-green-400' : 'text-red-400'">
                {{ change.change > 0 ? '+' : '' }}{{ change.change.toFixed(1) }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 社交网络分析 -->
    <div class="glass-card p-6">
      <h3 class="text-2xl font-bold text-white mb-4">🕸️ 社交网络分析</h3>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="p-4 bg-slate-800/50 rounded-lg">
          <div class="text-slate-400 text-sm mb-2">总连接数</div>
          <div class="text-3xl font-bold text-white">{{ report.socialAnalysis.totalConnections }}</div>
        </div>
        <div class="p-4 bg-slate-800/50 rounded-lg">
          <div class="text-slate-400 text-sm mb-2">最强关系</div>
          <div class="text-white font-semibold">
            {{ report.socialAnalysis.strongestBond?.target?.name || 'N/A' }}
          </div>
          <div class="text-purple-400 text-sm">
            强度: {{ report.socialAnalysis.strongestBond?.strength || 0 }}
          </div>
        </div>
        <div class="p-4 bg-slate-800/50 rounded-lg">
          <div class="text-slate-400 text-sm mb-2">最活跃月份</div>
          <div class="text-white font-semibold">
            {{ report.socialAnalysis.mostActiveMonth?.month || 0 }} 月
          </div>
          <div class="text-purple-400 text-sm">
            {{ report.socialAnalysis.mostActiveMonth?.eventCount || 0 }} 个事件
          </div>
        </div>
      </div>
    </div>

    <!-- 最珍贵的记忆 -->
    <div class="glass-card p-6">
      <h3 class="text-2xl font-bold text-white mb-4">💎 最珍贵的记忆</h3>
      <div class="space-y-4">
        <div
          v-for="memory in report.topMemories"
          :key="memory.id"
          class="p-6 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-lg border border-blue-500/20"
        >
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs px-3 py-1 bg-blue-500/20 text-blue-300 rounded-full">
              {{ memory.layer }}
            </span>
            <div class="flex items-center space-x-2">
              <span class="text-xs text-slate-500">重要性</span>
              <span class="text-yellow-400 font-bold">{{ memory.importance }}</span>
            </div>
          </div>
          <p class="text-slate-200 leading-relaxed">{{ memory.content }}</p>
          <p class="text-slate-500 text-sm mt-2">{{ formatDate(memory.createdAt) }}</p>
        </div>
      </div>
    </div>

    <!-- 最重要的关系 -->
    <div class="glass-card p-6">
      <h3 class="text-2xl font-bold text-white mb-4">👥 最重要的关系</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          v-for="rel in report.topRelationships"
          :key="rel.id"
          class="p-4 bg-slate-800/50 rounded-lg"
        >
          <div class="flex items-center justify-between mb-2">
            <h4 class="text-white font-semibold">{{ rel.target.name }}</h4>
            <span class="text-xs px-2 py-1 rounded" :class="getRelationshipTypeClass(rel.type)">
              {{ getRelationshipTypeLabel(rel.type) }}
            </span>
          </div>
          <div class="flex items-center space-x-2">
            <div class="flex-1 h-2 bg-slate-700 rounded-full overflow-hidden">
              <div
                class="h-full bg-gradient-to-r from-purple-500 to-pink-500"
                :style="{ width: `${rel.strength}%` }"
              />
            </div>
            <span class="text-purple-400 text-sm font-semibold">{{ rel.strength }}</span>
          </div>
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

const monthlyChart = ref<HTMLCanvasElement | null>(null)
const emotionChart = ref<HTMLCanvasElement | null>(null)

onMounted(async () => {
  await nextTick()
  drawMonthlyChart()
  drawEmotionChart()
})

function drawMonthlyChart() {
  if (!monthlyChart.value) return

  const canvas = monthlyChart.value
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  canvas.width = canvas.offsetWidth
  canvas.height = canvas.offsetHeight

  const monthlyStats = props.report.monthlyStats || []
  if (monthlyStats.length === 0) return

  const padding = 50
  const width = canvas.width - padding * 2
  const height = canvas.height - padding * 2
  const barWidth = width / 12 - 10

  const maxEvents = Math.max(...monthlyStats.map((m: any) => m.eventCount), 1)

  // 绘制坐标轴
  ctx.strokeStyle = '#475569'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(padding, padding)
  ctx.lineTo(padding, canvas.height - padding)
  ctx.lineTo(canvas.width - padding, canvas.height - padding)
  ctx.stroke()

  // 绘制柱状图
  monthlyStats.forEach((month: any, i: number) => {
    const x = padding + i * (width / 12) + 5
    const barHeight = (month.eventCount / maxEvents) * height
    const y = canvas.height - padding - barHeight

    const gradient = ctx.createLinearGradient(x, y, x, canvas.height - padding)
    gradient.addColorStop(0, '#a855f7')
    gradient.addColorStop(1, '#ec4899')
    ctx.fillStyle = gradient
    ctx.fillRect(x, y, barWidth, barHeight)

    // 数值
    ctx.fillStyle = '#fff'
    ctx.font = '12px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(month.eventCount.toString(), x + barWidth / 2, y - 5)

    // 月份标签
    ctx.fillStyle = '#94a3b8'
    ctx.font = '12px sans-serif'
    ctx.fillText(`${month.month}月`, x + barWidth / 2, canvas.height - padding + 25)
  })
}

function drawEmotionChart() {
  if (!emotionChart.value) return

  const canvas = emotionChart.value
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  canvas.width = canvas.offsetWidth
  canvas.height = canvas.offsetHeight

  const monthlyTrend = props.report.emotionalAnalysis.monthlyTrend || []
  if (monthlyTrend.length === 0) return

  const padding = 40
  const width = canvas.width - padding * 2
  const height = canvas.height - padding * 2

  const moods = monthlyTrend.map((m: any) => m.mood)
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
  ctx.lineWidth = 3
  ctx.beginPath()

  monthlyTrend.forEach((point: any, i: number) => {
    const x = padding + (i / (monthlyTrend.length - 1)) * width
    const y = padding + height - ((point.mood - minMood) / range) * height

    if (i === 0) {
      ctx.moveTo(x, y)
    } else {
      ctx.lineTo(x, y)
    }
  })

  ctx.stroke()

  // 绘制数据点
  monthlyTrend.forEach((point: any, i: number) => {
    const x = padding + (i / (monthlyTrend.length - 1)) * width
    const y = padding + height - ((point.mood - minMood) / range) * height

    ctx.fillStyle = point.mood >= 0 ? '#10b981' : '#ef4444'
    ctx.beginPath()
    ctx.arc(x, y, 5, 0, Math.PI * 2)
    ctx.fill()

    // 月份标签
    ctx.fillStyle = '#94a3b8'
    ctx.font = '10px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(`${point.month}月`, x, canvas.height - padding + 20)
  })
}

function getMoodColor(mood: number) {
  if (mood > 20) return 'text-green-400'
  if (mood > 0) return 'text-blue-400'
  if (mood > -20) return 'text-yellow-400'
  return 'text-red-400'
}

function getMilestoneIcon(type: string) {
  const icons: Record<string, string> = {
    first_event: '🌟',
    first_friend: '🤝',
    top_memory: '💭',
    achievement: '🏆'
  }
  return icons[type] || '✨'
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

function getRelationshipTypeClass(type: string) {
  const classes: Record<string, string> = {
    friend: 'bg-green-500/20 text-green-300',
    rival: 'bg-red-500/20 text-red-300',
    mentor: 'bg-blue-500/20 text-blue-300',
    mentee: 'bg-purple-500/20 text-purple-300',
    stranger: 'bg-slate-500/20 text-slate-300'
  }
  return classes[type] || 'bg-slate-500/20 text-slate-300'
}

function getPersonalityLabel(key: string) {
  const labels: Record<string, string> = {
    openness: '开放性',
    conscientiousness: '尽责性',
    extraversion: '外向性',
    agreeableness: '宜人性',
    neuroticism: '神经质',
    creativity: '创造力',
    curiosity: '好奇心',
    empathy: '共情能力'
  }
  return labels[key] || key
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

