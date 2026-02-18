<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 py-8">
    <div class="container mx-auto px-4">
      <div v-if="loading" class="text-center py-20">
        <div class="text-purple-400 text-xl">加载中...</div>
      </div>

      <div v-else-if="entity" class="space-y-6">
        <!-- 头部信息 -->
        <div class="glass-card p-6">
          <div class="flex items-start justify-between">
            <div class="flex items-center space-x-4">
              <div
                class="w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-3xl"
              >
                {{ getPrototypeIcon(entity.prototype) }}
              </div>
              <div>
                <h1 class="text-3xl font-bold text-white">{{ entity.name }}</h1>
                <p class="text-slate-400">{{ getPrototypeLabel(entity.prototype) }}</p>
                <div class="flex items-center space-x-4 mt-2 text-sm">
                  <span class="text-slate-400"
                    >状态:
                    <span class="text-green-400">{{ getStatusLabel(entity.status) }}</span></span
                  >
                  <span class="text-slate-400">创建于: {{ formatDate(entity.createdAt) }}</span>
                </div>
              </div>
            </div>

            <div class="flex space-x-2">
              <button
                @click="activeTab = 'growth'"
                class="px-4 py-2 rounded-lg transition-all"
                :class="
                  activeTab === 'growth'
                    ? 'bg-purple-500 text-white'
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                "
              >
                成长面板
              </button>
              <button
                @click="activeTab = 'intervention'"
                class="px-4 py-2 rounded-lg transition-all"
                :class="
                  activeTab === 'intervention'
                    ? 'bg-purple-500 text-white'
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                "
              >
                干预工具
              </button>
            </div>
          </div>
        </div>

        <!-- 成长面板 -->
        <div v-if="activeTab === 'growth'" class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- 性格雷达图 -->
          <div class="glass-card p-6">
            <h2 class="text-xl font-bold text-white mb-4">性格特征</h2>
            <div class="space-y-3">
              <div v-for="(value, key) in personality" :key="key" class="space-y-1">
                <div class="flex justify-between text-sm">
                  <span class="text-slate-300">{{ getPersonalityLabel(key) }}</span>
                  <span class="text-purple-400">{{ value }}</span>
                </div>
                <div class="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    class="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all"
                    :style="{ width: `${value}%` }"
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- 目标进度 -->
          <div class="glass-card p-6">
            <h2 class="text-xl font-bold text-white mb-4">目标进度</h2>
            <div class="space-y-4">
              <div v-for="goal in goals" :key="goal.id" class="p-4 bg-slate-800/50 rounded-lg">
                <div class="flex justify-between items-start mb-2">
                  <div>
                    <span class="text-xs px-2 py-1 bg-purple-500/20 text-purple-300 rounded">
                      {{ getGoalTypeLabel(goal.type) }}
                    </span>
                    <p class="text-white mt-2">{{ goal.description }}</p>
                  </div>
                  <span class="text-purple-400 font-bold">{{ goal.progress }}%</span>
                </div>
                <div class="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
                  <div
                    class="h-full bg-gradient-to-r from-green-500 to-blue-500 transition-all"
                    :style="{ width: `${goal.progress}%` }"
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- 最近事件 -->
          <div class="glass-card p-6 lg:col-span-2">
            <h2 class="text-xl font-bold text-white mb-4">最近事件</h2>
            <div class="space-y-3">
              <div
                v-for="event in recentEvents"
                :key="event.id"
                class="p-4 bg-slate-800/50 rounded-lg hover:bg-slate-800 transition-all"
              >
                <div class="flex justify-between items-start">
                  <div class="flex-1">
                    <div class="flex items-center space-x-2 mb-2">
                      <span class="text-xs px-2 py-1 bg-blue-500/20 text-blue-300 rounded">
                        {{ event.type }}
                      </span>
                      <span class="text-xs text-slate-500">{{ formatDate(event.timestamp) }}</span>
                    </div>
                    <h3 class="text-white font-semibold mb-1">{{ event.title }}</h3>
                    <p class="text-slate-400 text-sm">{{ event.description }}</p>
                  </div>
                </div>
              </div>

              <button
                v-if="hasMoreEvents"
                @click="loadMoreEvents"
                class="w-full py-2 text-purple-400 hover:text-purple-300 transition-all"
              >
                加载更多
              </button>
            </div>
          </div>

          <!-- 记忆统计 -->
          <div class="glass-card p-6">
            <h2 class="text-xl font-bold text-white mb-4">记忆统计</h2>
            <div class="space-y-4">
              <div class="flex justify-between items-center">
                <span class="text-slate-400">总记忆数</span>
                <span class="text-2xl font-bold text-white">{{ memoryStats.total }}</span>
              </div>
              <div class="space-y-2">
                <div class="flex justify-between text-sm">
                  <span class="text-slate-400">工作记忆</span>
                  <span class="text-purple-400">{{ memoryStats.byLayer?.working || 0 }}</span>
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-slate-400">情节记忆</span>
                  <span class="text-purple-400">{{ memoryStats.byLayer?.episodic || 0 }}</span>
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-slate-400">语义记忆</span>
                  <span class="text-purple-400">{{ memoryStats.byLayer?.semantic || 0 }}</span>
                </div>
              </div>
              <div class="pt-4 border-t border-slate-700">
                <div class="flex justify-between text-sm">
                  <span class="text-slate-400">平均重要性</span>
                  <span class="text-purple-400">{{ memoryStats.averageImportance }}</span>
                </div>
                <div class="flex justify-between text-sm mt-2">
                  <span class="text-slate-400">情感平衡</span>
                  <span
                    :class="
                      memoryStats.emotionalBalance > 0
                        ? 'text-green-400'
                        : memoryStats.emotionalBalance < 0
                          ? 'text-red-400'
                          : 'text-slate-400'
                    "
                  >
                    {{ memoryStats.emotionalBalance > 0 ? '+' : ''
                    }}{{ memoryStats.emotionalBalance }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- 关系网络 -->
          <div class="glass-card p-6">
            <h2 class="text-xl font-bold text-white mb-4">关系网络</h2>
            <div class="space-y-3">
              <div class="flex justify-between items-center">
                <span class="text-slate-400">总关系数</span>
                <span class="text-2xl font-bold text-white">{{
                  relationshipStats.total || 0
                }}</span>
              </div>
              <div class="space-y-2">
                <div
                  v-for="(count, type) in relationshipStats.byType"
                  :key="type"
                  class="flex justify-between text-sm"
                >
                  <span class="text-slate-400">{{ getRelationshipTypeLabel(type) }}</span>
                  <span class="text-purple-400">{{ count }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 干预工具 -->
        <div v-if="activeTab === 'intervention'" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- 知识投喂 -->
          <div class="glass-card p-6">
            <h2 class="text-xl font-bold text-white mb-4">💡 知识投喂</h2>
            <p class="text-slate-400 text-sm mb-4">向生命体传授新知识，帮助它学习和成长</p>
            <textarea
              v-model="interventionData.knowledge"
              rows="4"
              placeholder="输入要传授的知识..."
              class="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:border-purple-500 focus:outline-none mb-4"
            />
            <button
              @click="feedKnowledge"
              :disabled="!canIntervene || !interventionData.knowledge.trim()"
              class="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              投喂知识
            </button>
          </div>

          <!-- 性格修正卡 -->
          <div class="glass-card p-6">
            <h2 class="text-xl font-bold text-white mb-4">🎴 性格修正卡</h2>
            <p class="text-slate-400 text-sm mb-4">微调生命体的性格参数（慎用）</p>
            <div class="space-y-3 mb-4">
              <select
                v-model="interventionData.personalityKey"
                class="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white"
              >
                <option value="">选择性格参数</option>
                <option v-for="param in personalityParams" :key="param.key" :value="param.key">
                  {{ param.label }}
                </option>
              </select>
              <input
                v-model.number="interventionData.personalityValue"
                type="number"
                min="-10"
                max="10"
                placeholder="调整值 (-10 到 +10)"
                class="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white"
              />
            </div>
            <button
              @click="adjustPersonality"
              :disabled="!canIntervene || !interventionData.personalityKey"
              class="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              使用修正卡
            </button>
          </div>

          <!-- 紧急召回 -->
          <div class="glass-card p-6">
            <h2 class="text-xl font-bold text-white mb-4">🚨 紧急召回</h2>
            <p class="text-slate-400 text-sm mb-4">暂停生命体的自主活动，进行人工干预</p>
            <div class="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg mb-4">
              <p class="text-yellow-300 text-sm">⚠️ 召回会暂停生命体的进化，请谨慎使用</p>
            </div>
            <button
              @click="emergencyRecall"
              :disabled="!canIntervene || entity.status === 'paused'"
              class="w-full py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg hover:from-orange-600 hover:to-red-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {{ entity.status === 'paused' ? '已暂停' : '紧急召回' }}
            </button>
          </div>

          <!-- 干预次数提示 -->
          <div class="glass-card p-6 lg:col-span-3">
            <div class="flex items-center justify-between">
              <div>
                <h3 class="text-white font-semibold">今日剩余干预次数</h3>
                <p class="text-slate-400 text-sm">
                  每天最多可以干预 {{ interventionStore.maxPerDay }} 次
                </p>
              </div>
              <div class="text-3xl font-bold text-purple-400">
                {{ interventionStore.remainingCount }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="text-center py-20">
        <div class="text-red-400 text-xl">生命体不存在</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useEntityStore } from '~/stores/entity'
import { useEventStore } from '~/stores/event'
import { useInterventionStore } from '~/stores/intervention'
import { formatDate } from 'shared-utils'

const route = useRoute()
const entityStore = useEntityStore()
const eventStore = useEventStore()
const interventionStore = useInterventionStore()

const activeTab = ref<'growth' | 'intervention'>('growth')
const loading = ref(true)
const memoryStats = ref<any>({})
const relationshipStats = ref<any>({})

const interventionData = ref({
  knowledge: '',
  personalityKey: '',
  personalityValue: 0
})

const personalityParams = [
  { key: 'openness', label: '开放性' },
  { key: 'conscientiousness', label: '尽责性' },
  { key: 'extraversion', label: '外向性' },
  { key: 'agreeableness', label: '宜人性' },
  { key: 'neuroticism', label: '神经质' },
  { key: 'creativity', label: '创造力' },
  { key: 'curiosity', label: '好奇心' },
  { key: 'empathy', label: '共情能力' }
]

const entity = computed(() => entityStore.currentEntity)
const personality = computed(() => (entity.value?.personality as any) || {})
const goals = computed(() => (entity.value?.goals as any[]) || [])
const recentEvents = computed(() => eventStore.events)
const hasMoreEvents = computed(() => eventStore.hasMore)
const canIntervene = computed(() => interventionStore.canIntervene)

onMounted(async () => {
  const id = route.params.id as string

  await Promise.all([
    entityStore.fetchEntity(id),
    eventStore.fetchEvents(id),
    fetchMemoryStats(id),
    fetchRelationshipStats(id)
  ])

  loading.value = false
})

async function fetchMemoryStats(id: string) {
  try {
    const response = await $fetch(`/api/entity/${id}/memories`)
    if (response.success) {
      memoryStats.value = response.data.stats
    }
  } catch (error) {
    console.error('Fetch memory stats error:', error)
  }
}

async function fetchRelationshipStats(id: string) {
  try {
    const response = await $fetch(`/api/entity/${id}/relationships`)
    if (response.success) {
      relationshipStats.value = {
        total: response.data.network.all.length,
        byType: response.data.stats
      }
    }
  } catch (error) {
    console.error('Fetch relationship stats error:', error)
  }
}

async function loadMoreEvents() {
  if (entity.value) {
    await eventStore.loadMore(entity.value.id)
  }
}

async function feedKnowledge() {
  if (!entity.value || !interventionData.value.knowledge.trim()) return

  try {
    await interventionStore.createIntervention({
      userId: 'test-user-id', // TODO: 从认证系统获取
      entityId: entity.value.id,
      type: 'knowledge',
      content: interventionData.value.knowledge,
      cost: 1
    })

    interventionData.value.knowledge = ''
    alert('知识投喂成功！')
  } catch (error: any) {
    alert(error.message || '投喂失败')
  }
}

async function adjustPersonality() {
  if (!entity.value || !interventionData.value.personalityKey) return

  try {
    await interventionStore.createIntervention({
      userId: 'test-user-id',
      entityId: entity.value.id,
      type: 'personality',
      content: `调整${interventionData.value.personalityKey}: ${interventionData.value.personalityValue}`,
      cost: 1
    })

    // 更新本地性格参数
    const newPersonality = { ...personality.value }
    newPersonality[interventionData.value.personalityKey] = Math.max(
      0,
      Math.min(
        100,
        newPersonality[interventionData.value.personalityKey] +
          interventionData.value.personalityValue
      )
    )

    await entityStore.updateEntity(entity.value.id, {
      personality: newPersonality
    })

    interventionData.value.personalityKey = ''
    interventionData.value.personalityValue = 0
    alert('性格修正成功！')
  } catch (error: any) {
    alert(error.message || '修正失败')
  }
}

async function emergencyRecall() {
  if (!entity.value) return

  try {
    await interventionStore.createIntervention({
      userId: 'test-user-id',
      entityId: entity.value.id,
      type: 'recall',
      content: '紧急召回',
      cost: 1
    })

    await entityStore.updateEntity(entity.value.id, {
      status: 'paused'
    })

    alert('召回成功！生命体已暂停')
  } catch (error: any) {
    alert(error.message || '召回失败')
  }
}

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

function getGoalTypeLabel(type: string) {
  const labels: Record<string, string> = {
    skill: '技能',
    relationship: '关系',
    achievement: '成就',
    exploration: '探索'
  }
  return labels[type] || type
}

function getPersonalityLabel(key: string) {
  const param = personalityParams.find(p => p.key === key)
  return param?.label || key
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
