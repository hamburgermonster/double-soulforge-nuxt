<template>
  <div>
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-white mb-2">数据监控面板</h1>
      <p class="text-gray-400">实时监控系统运行状态和关键指标</p>
    </div>

    <!-- 关键指标卡片 -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <StatCard
        v-for="stat in stats"
        :key="stat.label"
        :label="stat.label"
        :value="stat.value"
        :change="stat.change"
        :icon="stat.icon"
        :loading="loading"
      />
    </div>

    <!-- 图表区域 -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
      <!-- 生命体创建趋势 -->
      <div class="bg-gray-900 rounded-xl p-6 border border-gray-800">
        <h3 class="text-lg font-semibold text-white mb-4">生命体创建趋势</h3>
        <div v-if="loading" class="h-64 flex items-center justify-center">
          <UIcon name="i-heroicons-arrow-path-20-solid" class="w-8 h-8 text-gray-600 animate-spin" />
        </div>
        <div v-else-if="entityChartRef" class="h-64">
          <canvas ref="entityChartRef"></canvas>
        </div>
      </div>

      <!-- 用户活跃度 -->
      <div class="bg-gray-900 rounded-xl p-6 border border-gray-800">
        <h3 class="text-lg font-semibold text-white mb-4">用户活跃度</h3>
        <div v-if="loading" class="h-64 flex items-center justify-center">
          <UIcon name="i-heroicons-arrow-path-20-solid" class="w-8 h-8 text-gray-600 animate-spin" />
        </div>
        <div v-else-if="userChartRef" class="h-64">
          <canvas ref="userChartRef"></canvas>
        </div>
      </div>
    </div>

    <!-- 系统性能监控 -->
    <div class="bg-gray-900 rounded-xl p-6 border border-gray-800 mb-8">
      <h3 class="text-lg font-semibold text-white mb-4">系统性能</h3>
      <div v-if="loading" class="h-32 flex items-center justify-center">
        <UIcon name="i-heroicons-arrow-path-20-solid" class="w-8 h-8 text-gray-600 animate-spin" />
      </div>
      <div v-else class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <PerformanceMetric
          label="CPU 使用率"
          :value="performance.cpu"
          unit="%"
          :status="getStatus(performance.cpu, 80)"
        />
        <PerformanceMetric
          label="内存使用率"
          :value="performance.memory"
          unit="%"
          :status="getStatus(performance.memory, 85)"
        />
        <PerformanceMetric
          label="API 响应时间"
          :value="performance.responseTime"
          unit="ms"
          :status="getStatus(performance.responseTime, 500, true)"
        />
      </div>
    </div>

    <!-- 异常告警 -->
    <div class="bg-gray-900 rounded-xl p-6 border border-gray-800">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-lg font-semibold text-white">异常告警</h3>
        <UBadge v-if="alerts.length > 0" color="red" variant="solid">{{ alerts.length }}</UBadge>
      </div>
      <div v-if="loading" class="h-32 flex items-center justify-center">
        <UIcon name="i-heroicons-arrow-path-20-solid" class="w-8 h-8 text-gray-600 animate-spin" />
      </div>
      <div v-else-if="alerts.length === 0" class="text-center py-8 text-gray-500">
        <UIcon name="i-heroicons-check-circle-20-solid" class="w-12 h-12 mx-auto mb-2" />
        <p>暂无异常告警</p>
      </div>
      <div v-else class="space-y-3">
        <AlertItem
          v-for="alert in alerts"
          :key="alert.id"
          :alert="alert"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import Chart from 'chart.js/auto'

const loading = ref(true)
const entityChartRef = ref<HTMLCanvasElement>()
const userChartRef = ref<HTMLCanvasElement>()

const stats = ref([
  { label: '总用户数', value: '0', change: '+0%', icon: 'i-heroicons-users' },
  { label: '活跃生命体', value: '0', change: '+0%', icon: 'i-heroicons-cube' },
  { label: '今日事件数', value: '0', change: '+0%', icon: 'i-heroicons-bolt' },
  { label: '系统健康度', value: '0%', change: '+0%', icon: 'i-heroicons-heart' }
])

const performance = ref({
  cpu: 0,
  memory: 0,
  responseTime: 0
})

const alerts = ref<any[]>([])

const getStatus = (value: number, threshold: number, reverse = false) => {
  if (reverse) {
    return value < threshold ? 'success' : value < threshold * 1.5 ? 'warning' : 'error'
  }
  return value < threshold ? 'success' : value < threshold * 1.2 ? 'warning' : 'error'
}

const fetchDashboardData = async () => {
  try {
    const response = await $fetch('/api/admin/dashboard')
    
    stats.value = [
      { label: '总用户数', value: response.stats.totalUsers.toString(), change: response.stats.userGrowth, icon: 'i-heroicons-users-20-solid' },
      { label: '活跃生命体', value: response.stats.activeEntities.toString(), change: response.stats.entityGrowth, icon: 'i-heroicons-cube-20-solid' },
      { label: '今日事件数', value: response.stats.todayEvents.toString(), change: response.stats.eventGrowth, icon: 'i-heroicons-bolt-20-solid' },
      { label: '系统健康度', value: `${response.stats.systemHealth}%`, change: response.stats.healthChange, icon: 'i-heroicons-heart-20-solid' }
    ]

    performance.value = response.performance
    alerts.value = response.alerts

    // 等待下一帧再绘制图表
    await nextTick()
    
    // 绘制图表
    if (entityChartRef.value) {
      new Chart(entityChartRef.value, {
        type: 'line',
        data: {
          labels: response.charts.entityTrend.labels,
          datasets: [{
            label: '生命体创建数',
            data: response.charts.entityTrend.data,
            borderColor: 'rgb(147, 51, 234)',
            backgroundColor: 'rgba(147, 51, 234, 0.1)',
            tension: 0.4,
            fill: true
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false }
          },
          scales: {
            y: { beginAtZero: true, grid: { color: 'rgba(255, 255, 255, 0.1)' }, ticks: { color: '#9ca3af' } },
            x: { grid: { color: 'rgba(255, 255, 255, 0.1)' }, ticks: { color: '#9ca3af' } }
          }
        }
      })
    }

    if (userChartRef.value) {
      new Chart(userChartRef.value, {
        type: 'bar',
        data: {
          labels: response.charts.userActivity.labels,
          datasets: [{
            label: '活跃用户数',
            data: response.charts.userActivity.data,
            backgroundColor: 'rgba(59, 130, 246, 0.8)',
            borderRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false }
          },
          scales: {
            y: { beginAtZero: true, grid: { color: 'rgba(255, 255, 255, 0.1)' }, ticks: { color: '#9ca3af' } },
            x: { grid: { display: false }, ticks: { color: '#9ca3af' } }
          }
        }
      })
    }
  } catch (error) {
    console.error('Failed to fetch dashboard data:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchDashboardData()
})
</script>
