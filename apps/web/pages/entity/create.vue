<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 py-12">
    <div class="container mx-auto px-4 max-w-4xl">
      <!-- 进度指示器 -->
      <div class="mb-12">
        <div class="flex items-center justify-between">
          <div
            v-for="(stepItem, index) in steps"
            :key="index"
            class="flex items-center"
            :class="{ 'flex-1': index < steps.length - 1 }"
          >
            <div class="flex flex-col items-center">
              <div
                class="w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold transition-all"
                :class="
                  step > index
                    ? 'bg-purple-500 text-white'
                    : step === index
                      ? 'bg-purple-500/50 text-white ring-4 ring-purple-500/30'
                      : 'bg-slate-800 text-slate-500'
                "
              >
                {{ index + 1 }}
              </div>
              <span
                class="mt-2 text-sm"
                :class="step >= index ? 'text-purple-300' : 'text-slate-500'"
              >
                {{ stepItem }}
              </span>
            </div>
            <div
              v-if="index < steps.length - 1"
              class="flex-1 h-1 mx-4"
              :class="step > index ? 'bg-purple-500' : 'bg-slate-800'"
            />
          </div>
        </div>
      </div>

      <!-- 步骤内容 -->
      <div class="glass-card p-8">
        <!-- 步骤 1: 选择原型 -->
        <div v-if="step === 0" class="space-y-6">
          <h2 class="text-3xl font-bold gradient-text mb-6">选择生命体原型</h2>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div
              v-for="prototype in prototypes"
              :key="prototype.value"
              class="p-6 rounded-lg border-2 cursor-pointer transition-all"
              :class="
                formData.prototype === prototype.value
                  ? 'border-purple-500 bg-purple-500/10'
                  : 'border-slate-700 hover:border-purple-500/50'
              "
              @click="formData.prototype = prototype.value"
            >
              <div class="text-4xl mb-3">{{ prototype.icon }}</div>
              <h3 class="text-xl font-bold text-white mb-2">{{ prototype.label }}</h3>
              <p class="text-slate-300 text-sm">{{ prototype.description }}</p>
            </div>
          </div>
        </div>

        <!-- 步骤 2: 设定性格和目标 -->
        <div v-if="step === 1" class="space-y-6">
          <h2 class="text-3xl font-bold gradient-text mb-6">设定性格与目标</h2>

          <!-- 名字 -->
          <div>
            <label class="block text-white mb-2">生命体名字</label>
            <input
              v-model="formData.name"
              type="text"
              placeholder="给你的生命体起个名字"
              class="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:border-purple-500 focus:outline-none"
            />
          </div>

          <!-- 性格参数 -->
          <div class="space-y-4">
            <h3 class="text-xl font-bold text-white">性格参数</h3>
            <div v-for="param in personalityParams" :key="param.key" class="space-y-2">
              <div class="flex justify-between text-sm">
                <span class="text-slate-300">{{ param.label }}</span>
                <span class="text-purple-400">{{ formData.personality[param.key] }}</span>
              </div>
              <input
                v-model.number="formData.personality[param.key]"
                type="range"
                min="0"
                max="100"
                class="w-full"
              />
            </div>
          </div>

          <!-- 目标设定 -->
          <div class="space-y-4">
            <h3 class="text-xl font-bold text-white">设定目标</h3>
            <div
              v-for="(goal, index) in formData.goals"
              :key="index"
              class="p-4 bg-slate-800 rounded-lg space-y-3"
            >
              <div class="flex justify-between items-center">
                <select
                  v-model="goal.type"
                  class="px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white"
                >
                  <option value="skill">技能习得</option>
                  <option value="relationship">关系建立</option>
                  <option value="achievement">成就达成</option>
                  <option value="exploration">探索发现</option>
                </select>
                <button
                  v-if="formData.goals.length > 1"
                  @click="removeGoal(index)"
                  class="text-red-400 hover:text-red-300"
                >
                  删除
                </button>
              </div>
              <input
                v-model="goal.description"
                type="text"
                placeholder="描述这个目标..."
                class="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded text-white"
              />
            </div>
            <button
              v-if="formData.goals.length < 5"
              @click="addGoal"
              class="w-full py-2 border-2 border-dashed border-slate-700 rounded-lg text-slate-400 hover:border-purple-500 hover:text-purple-400 transition-all"
            >
              + 添加目标
            </button>
          </div>
        </div>

        <!-- 步骤 3: 注入记忆 -->
        <div v-if="step === 2" class="space-y-6">
          <h2 class="text-3xl font-bold gradient-text mb-6">注入初始记忆</h2>

          <p class="text-slate-300">为你的生命体注入一些初始记忆，这将影响它的性格和行为。</p>

          <textarea
            v-model="formData.initialMemory"
            rows="6"
            placeholder="例如：我记得小时候经常在图书馆度过，那里安静的氛围让我感到平静..."
            class="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:border-purple-500 focus:outline-none"
          />

          <!-- 预览 -->
          <div class="p-6 bg-slate-800/50 rounded-lg">
            <h3 class="text-lg font-bold text-white mb-4">生命体预览</h3>
            <div class="space-y-2 text-sm">
              <p>
                <span class="text-slate-400">名字：</span
                ><span class="text-white">{{ formData.name || '未设置' }}</span>
              </p>
              <p>
                <span class="text-slate-400">原型：</span
                ><span class="text-white">{{ getPrototypeLabel(formData.prototype) }}</span>
              </p>
              <p>
                <span class="text-slate-400">目标数量：</span
                ><span class="text-white">{{ formData.goals.length }}</span>
              </p>
            </div>
          </div>
        </div>

        <!-- 按钮 -->
        <div class="flex justify-between mt-8">
          <button
            v-if="step > 0"
            @click="prevStep"
            class="px-6 py-3 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition-all"
          >
            上一步
          </button>
          <div v-else />

          <button
            v-if="step < 2"
            @click="nextStep"
            :disabled="!canProceed"
            class="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            下一步
          </button>
          <button
            v-else
            @click="createEntity"
            :disabled="creating || !canProceed"
            class="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ creating ? '创建中...' : '创建生命体' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useEntityStore } from '~/stores/entity'
import { generateId } from 'shared-utils'

const router = useRouter()
const entityStore = useEntityStore()

const step = ref(0)
const creating = ref(false)

const steps = ['选择原型', '设定性格', '注入记忆']

const prototypes = [
  {
    value: 'explorer',
    label: '探索者',
    icon: '🧭',
    description: '充满好奇心，喜欢探索未知的世界'
  },
  {
    value: 'creator',
    label: '创造者',
    icon: '🎨',
    description: '富有创造力，热爱艺术和创作'
  },
  {
    value: 'socialite',
    label: '社交家',
    icon: '💬',
    description: '善于交际，喜欢与他人互动'
  },
  {
    value: 'scholar',
    label: '学者',
    icon: '📚',
    description: '热爱学习，追求知识和智慧'
  },
  {
    value: 'dreamer',
    label: '梦想家',
    icon: '✨',
    description: '充满想象力，追逐梦想'
  }
]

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

const formData = ref({
  name: '',
  prototype: 'explorer' as any,
  personality: {
    openness: 50,
    conscientiousness: 50,
    extraversion: 50,
    agreeableness: 50,
    neuroticism: 50,
    creativity: 50,
    curiosity: 50,
    empathy: 50
  },
  goals: [
    {
      id: generateId('goal'),
      type: 'exploration' as any,
      description: '',
      progress: 0,
      completed: false
    }
  ],
  initialMemory: ''
})

const canProceed = computed(() => {
  if (step.value === 0) return !!formData.value.prototype
  if (step.value === 1)
    return (
      formData.value.name.trim().length > 0 &&
      formData.value.goals.every(g => g.description.trim().length > 0)
    )
  return true
})

function nextStep() {
  if (canProceed.value && step.value < 2) {
    step.value++
  }
}

function prevStep() {
  if (step.value > 0) {
    step.value--
  }
}

function addGoal() {
  if (formData.value.goals.length < 5) {
    formData.value.goals.push({
      id: generateId('goal'),
      type: 'skill',
      description: '',
      progress: 0,
      completed: false
    })
  }
}

function removeGoal(index: number) {
  formData.value.goals.splice(index, 1)
}

function getPrototypeLabel(value: string) {
  return prototypes.find(p => p.value === value)?.label || value
}

async function createEntity() {
  creating.value = true

  try {
    const entity = await entityStore.createEntity({
      userId: 'test-user-id', // TODO: 从认证系统获取
      name: formData.value.name,
      prototype: formData.value.prototype,
      personality: formData.value.personality,
      goals: formData.value.goals
    })

    // 跳转到生命体详情页
    router.push(`/entity/${entity.id}`)
  } catch (error: any) {
    console.error('Create entity failed:', error)

    // 显示详细的错误信息
    let errorMessage = '创建失败，请重试'
    if (error.data?.data) {
      // Zod 验证错误
      const errors = error.data.data
      const errorDetails = errors.map((e: any) => `${e.path.join('.')}: ${e.message}`).join('\n')
      errorMessage = `数据验证失败：\n${errorDetails}`
    } else if (error.data?.message) {
      errorMessage = error.data.message
    } else if (error.message) {
      errorMessage = error.message
    }

    alert(errorMessage)
  } finally {
    creating.value = false
  }
}
</script>

<style scoped>
.glass-card {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.gradient-text {
  background: linear-gradient(to right, #a855f7, #ec4899);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

input[type='range'] {
  -webkit-appearance: none;
  appearance: none;
  height: 6px;
  border-radius: 3px;
  background: #1e293b;
  outline: none;
}

input[type='range']::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #a855f7;
  cursor: pointer;
}

input[type='range']::-moz-range-thumb {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #a855f7;
  cursor: pointer;
  border: none;
}
</style>
