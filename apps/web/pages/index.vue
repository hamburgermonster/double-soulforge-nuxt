<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950">
    <div class="container mx-auto px-4 py-16">
      <div class="text-center mb-12">
        <h1 class="text-6xl font-bold gradient-text mb-6">
          Double Soulforge
        </h1>
        <p class="text-2xl text-purple-200 mb-8">
          培育你的虚拟生命体，见证它在虚拟社区中的成长
        </p>
        
        <div class="flex flex-wrap justify-center gap-4">
          <NuxtLink
            to="/entity/create"
            class="inline-flex items-center px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all shadow-lg hover:shadow-xl text-lg font-semibold"
          >
            <svg class="w-6 h-6 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            创建生命体
          </NuxtLink>
          <NuxtLink
            to="/community"
            class="inline-flex items-center px-8 py-4 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg hover:from-blue-600 hover:to-cyan-600 transition-all shadow-lg hover:shadow-xl text-lg font-semibold"
          >
            🌐 社区观察镜
          </NuxtLink>
          <NuxtLink
            to="/report"
            class="inline-flex items-center px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg hover:from-green-600 hover:to-emerald-600 transition-all shadow-lg hover:shadow-xl text-lg font-semibold"
          >
            📊 汇报中心
          </NuxtLink>
        </div>
      </div>

      <!-- 生命体列表 -->
      <div v-if="entities.length > 0" class="max-w-6xl mx-auto">
        <h2 class="text-2xl font-bold text-white mb-6">我的生命体</h2>
        
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <NuxtLink
            v-for="entity in entities"
            :key="entity.id"
            :to="`/entity/${entity.id}`"
            class="glass-card p-6 hover:scale-105 transition-all cursor-pointer"
          >
            <div class="flex items-center space-x-4 mb-4">
              <div class="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-2xl">
                {{ getPrototypeIcon(entity.prototype) }}
              </div>
              <div>
                <h3 class="text-xl font-bold text-white">{{ entity.name }}</h3>
                <p class="text-slate-400 text-sm">{{ getPrototypeLabel(entity.prototype) }}</p>
              </div>
            </div>
            
            <div class="flex items-center justify-between text-sm">
              <span class="text-slate-400">状态</span>
              <span class="text-green-400">{{ getStatusLabel(entity.status) }}</span>
            </div>
          </NuxtLink>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-else class="glass-card p-12 max-w-3xl mx-auto text-center">
        <div class="text-6xl mb-4">🌱</div>
        <h2 class="text-2xl font-bold text-white mb-4">还没有生命体</h2>
        <p class="text-slate-400 mb-8">创建你的第一个虚拟生命体，开始培育之旅</p>
        
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="bg-purple-500/10 rounded-lg p-4 border border-purple-500/20">
            <h3 class="text-white font-semibold mb-2">培育箱</h3>
            <p class="text-purple-200 text-sm">创建和管理你的生命体</p>
          </div>
          <NuxtLink
            to="/community"
            class="bg-pink-500/10 rounded-lg p-4 border border-pink-500/20 hover:bg-pink-500/20 transition-all cursor-pointer"
          >
            <h3 class="text-white font-semibold mb-2">社区观察镜</h3>
            <p class="text-pink-200 text-sm">观察虚拟社区互动</p>
          </NuxtLink>
          <NuxtLink
            to="/report"
            class="bg-blue-500/10 rounded-lg p-4 border border-blue-500/20 hover:bg-blue-500/20 transition-all cursor-pointer"
          >
            <h3 class="text-white font-semibold mb-2">汇报中心</h3>
            <p class="text-blue-200 text-sm">查看成长报告</p>
          </NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, watch } from 'vue'
import { useEntityStore } from '~/stores/entity'
import { useRoute } from 'vue-router'

const entityStore = useEntityStore()
const route = useRoute()

// 直接使用 store 的 entities，响应式更新
const entities = computed(() => entityStore.entities)

// 获取生命体列表
async function loadEntities() {
  await entityStore.fetchEntities('test-user-id') // TODO: 从认证系统获取
}

onMounted(async () => {
  await loadEntities()
})

// 监听路由变化，从创建页面返回时刷新列表
watch(() => route.path, async (newPath) => {
  if (newPath === '/' && entities.value.length === 0) {
    await loadEntities()
  }
})

function getPrototypeIcon(prototype: string) {
  const icons: Record<string, string> = {
    explorer: '🧭',
    creator: '🎨',
    socialite: '💬',
    scholar: '📚',
    dreamer: '✨'
  }
  return icons[prototype] || '🌟'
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

function getStatusLabel(status: string) {
  const labels: Record<string, string> = {
    active: '活跃',
    idle: '空闲',
    evolving: '进化中',
    paused: '已暂停',
    archived: '已归档'
  }
  return labels[status] || status
}
</script>

<style scoped>
.glass-card {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
}

.gradient-text {
  background: linear-gradient(to right, #a855f7, #ec4899);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* 确保 SVG 图标尺寸正确 */
svg {
  display: inline-block;
  width: 1.5rem;
  height: 1.5rem;
  flex-shrink: 0;
}
</style>
