<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 py-8">
    <div class="container mx-auto px-4">
      <!-- 头部 -->
      <div class="glass-card p-6 mb-6">
        <h1 class="text-3xl font-bold text-white mb-2">📊 汇报中心</h1>
        <p class="text-slate-400">查看生命体的成长报告和数据分析</p>
      </div>

      <!-- 生命体选择 -->
      <div class="glass-card p-6 mb-6">
        <label class="block text-white font-semibold mb-3">选择生命体</label>
        <select
          v-model="selectedEntityId"
          @change="onEntityChange"
          class="w-full md:w-96 px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:border-purple-500 focus:outline-none"
        >
          <option value="">请选择生命体</option>
          <option v-for="entity in entities" :key="entity.id" :value="entity.id">
            {{ entity.name }} ({{ getPrototypeLabel(entity.prototype) }})
          </option>
        </select>
      </div>

      <!-- 报告类型标签 -->
      <div v-if="selectedEntityId" class="flex space-x-2 mb-6">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          @click="activeTab = tab.id"
          class="px-6 py-3 rounded-lg transition-all"
          :class="activeTab === tab.id ? 'bg-purple-500 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'"
        >
          {{ tab.label }}
        </button>
      </div>

      <!-- 加载状态 -->
      <div v-if="reportStore.loading" class="text-center py-20">
        <div class="text-purple-400 text-xl">加载中...</div>
      </div>

      <!-- 日报 -->
      <div v-else-if="activeTab === 'daily' && dailyReport" class="space-y-6">
        <DailyReportView :report="dailyReport" @share="shareReport('daily')" />
      </div>

      <!-- 周报 -->
      <div v-else-if="activeTab === 'weekly' && weeklyReport" class="space-y-6">
        <WeeklyReportView :report="weeklyReport" @share="shareReport('weekly')" />
      </div>

      <!-- 年度回忆录 -->
      <div v-else-if="activeTab === 'annual' && annualReport" class="space-y-6">
        <AnnualReportView :report="annualReport" @share="shareReport('annual')" />
      </div>

      <!-- 空状态 -->
      <div v-else-if="selectedEntityId && !reportStore.loading" class="glass-card p-12 text-center">
        <div class="text-6xl mb-4">📊</div>
        <h2 class="text-2xl font-bold text-white mb-4">暂无报告数据</h2>
        <p class="text-slate-400">请等待生命体产生更多活动</p>
      </div>

      <!-- 未选择生命体 -->
      <div v-else-if="!selectedEntityId" class="glass-card p-12 text-center">
        <div class="text-6xl mb-4">🎯</div>
        <h2 class="text-2xl font-bold text-white mb-4">请选择生命体</h2>
        <p class="text-slate-400">选择一个生命体查看其成长报告</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useEntityStore } from '~/stores/entity'
import { useReportStore } from '~/stores/report'
import DailyReportView from '~/components/report/DailyReportView.vue'
import WeeklyReportView from '~/components/report/WeeklyReportView.vue'
import AnnualReportView from '~/components/report/AnnualReportView.vue'

const entityStore = useEntityStore()
const reportStore = useReportStore()

const selectedEntityId = ref('')
const activeTab = ref<'daily' | 'weekly' | 'annual'>('daily')

const tabs = [
  { id: 'daily', label: '📅 日报' },
  { id: 'weekly', label: '📆 周报' },
  { id: 'annual', label: '📖 年度回忆录' }
]

const entities = computed(() => entityStore.entities)
const dailyReport = computed(() => reportStore.dailyReport)
const weeklyReport = computed(() => reportStore.weeklyReport)
const annualReport = computed(() => reportStore.annualReport)

onMounted(async () => {
  await entityStore.fetchEntities('test-user-id')
  
  // 如果有生命体，默认选择第一个
  if (entities.value.length > 0) {
    selectedEntityId.value = entities.value[0].id
    await loadReport()
  }
})

watch(activeTab, async () => {
  if (selectedEntityId.value) {
    await loadReport()
  }
})

async function onEntityChange() {
  if (selectedEntityId.value) {
    await loadReport()
  }
}

async function loadReport() {
  if (!selectedEntityId.value) return

  switch (activeTab.value) {
    case 'daily':
      await reportStore.fetchDailyReport(selectedEntityId.value)
      break
    case 'weekly':
      await reportStore.fetchWeeklyReport(selectedEntityId.value)
      break
    case 'annual':
      await reportStore.fetchAnnualReport(selectedEntityId.value)
      break
  }
}

async function shareReport(type: 'daily' | 'weekly' | 'annual') {
  try {
    let reportData
    switch (type) {
      case 'daily':
        reportData = dailyReport.value
        break
      case 'weekly':
        reportData = weeklyReport.value
        break
      case 'annual':
        reportData = annualReport.value
        break
    }

    if (!reportData) return

    const share = await reportStore.createShare(type, reportData, selectedEntityId.value)
    
    // 复制链接到剪贴板
    await navigator.clipboard.writeText(share.shareUrl)
    // eslint-disable-next-line no-alert
    window.alert('分享链接已复制到剪贴板！')
  } catch (error: any) {
    // eslint-disable-next-line no-alert
    window.alert(error.message || '分享失败')
  }
}

function getPrototypeLabel(prototype: string) {
  const labels: Record<string, string> = {
    explorer: '探索者',
    creator: '创造者',
    socialite: '社交家',
    scholar: '学者',
    dreamer: '梦想家'
  }
  return labels[prototype] || prototype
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

