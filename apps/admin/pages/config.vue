<template>
  <div>
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-white mb-2">系统配置</h1>
      <p class="text-gray-400">管理系统参数和功能开关</p>
    </div>

    <!-- 配置分类 -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- 时间引擎配置 -->
      <div class="bg-gray-900 rounded-xl p-6 border border-gray-800">
        <div class="flex items-center gap-3 mb-6">
          <div class="w-10 h-10 rounded-lg bg-purple-600/20 flex items-center justify-center">
            <UIcon name="i-heroicons-clock" class="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h3 class="text-lg font-semibold text-white">时间引擎</h3>
            <p class="text-sm text-gray-400">虚拟时间推进配置</p>
          </div>
        </div>

        <div class="space-y-4">
          <ConfigItem
            label="时间加速比"
            description="虚拟世界与现实世界的时间比例"
            v-model="config.timeEngine.accelerationRatio"
            type="number"
            :min="1"
            :max="1000"
            suffix="x"
          />
          <ConfigItem
            label="推进间隔"
            description="时间推进的执行间隔"
            v-model="config.timeEngine.tickInterval"
            type="number"
            :min="1"
            :max="3600"
            suffix="秒"
          />
          <ConfigItem
            label="启用自动推进"
            description="是否自动推进虚拟时间"
            v-model="config.timeEngine.autoAdvance"
            type="switch"
          />
        </div>
      </div>

      <!-- 事件生成配置 -->
      <div class="bg-gray-900 rounded-xl p-6 border border-gray-800">
        <div class="flex items-center gap-3 mb-6">
          <div class="w-10 h-10 rounded-lg bg-blue-600/20 flex items-center justify-center">
            <UIcon name="i-heroicons-bolt" class="w-5 h-5 text-blue-400" />
          </div>
          <div>
            <h3 class="text-lg font-semibold text-white">事件生成</h3>
            <p class="text-sm text-gray-400">事件生成规则配置</p>
          </div>
        </div>

        <div class="space-y-4">
          <ConfigItem
            label="事件生成频率"
            description="每个生命体每天生成的事件数量"
            v-model="config.eventGeneration.frequency"
            type="number"
            :min="1"
            :max="100"
            suffix="个/天"
          />
          <ConfigItem
            label="社交事件概率"
            description="生成社交类事件的概率"
            v-model="config.eventGeneration.socialProbability"
            type="slider"
            :min="0"
            :max="100"
            suffix="%"
          />
          <ConfigItem
            label="启用随机事件"
            description="是否生成随机突发事件"
            v-model="config.eventGeneration.enableRandomEvents"
            type="switch"
          />
        </div>
      </div>

      <!-- AI 生成配置 -->
      <div class="bg-gray-900 rounded-xl p-6 border border-gray-800">
        <div class="flex items-center gap-3 mb-6">
          <div class="w-10 h-10 rounded-lg bg-green-600/20 flex items-center justify-center">
            <UIcon name="i-heroicons-sparkles" class="w-5 h-5 text-green-400" />
          </div>
          <div>
            <h3 class="text-lg font-semibold text-white">AI 生成</h3>
            <p class="text-sm text-gray-400">内容生成参数配置</p>
          </div>
        </div>

        <div class="space-y-4">
          <ConfigItem
            label="LLM 模型"
            description="使用的语言模型"
            v-model="config.aiGeneration.model"
            type="select"
            :options="modelOptions"
          />
          <ConfigItem
            label="生成温度"
            description="控制生成内容的随机性"
            v-model="config.aiGeneration.temperature"
            type="slider"
            :min="0"
            :max="2"
            :step="0.1"
          />
          <ConfigItem
            label="最大Token数"
            description="单次生成的最大Token数量"
            v-model="config.aiGeneration.maxTokens"
            type="number"
            :min="100"
            :max="4000"
          />
        </div>
      </div>

      <!-- 记忆管理配置 -->
      <div class="bg-gray-900 rounded-xl p-6 border border-gray-800">
        <div class="flex items-center gap-3 mb-6">
          <div class="w-10 h-10 rounded-lg bg-yellow-600/20 flex items-center justify-center">
            <UIcon name="i-heroicons-light-bulb" class="w-5 h-5 text-yellow-400" />
          </div>
          <div>
            <h3 class="text-lg font-semibold text-white">记忆管理</h3>
            <p class="text-sm text-gray-400">记忆压缩和检索配置</p>
          </div>
        </div>

        <div class="space-y-4">
          <ConfigItem
            label="短期记忆容量"
            description="短期记忆的最大数量"
            v-model="config.memory.shortTermCapacity"
            type="number"
            :min="10"
            :max="1000"
          />
          <ConfigItem
            label="压缩阈值"
            description="触发记忆压缩的阈值"
            v-model="config.memory.compressionThreshold"
            type="number"
            :min="50"
            :max="500"
          />
          <ConfigItem
            label="启用自动压缩"
            description="是否自动压缩记忆"
            v-model="config.memory.autoCompression"
            type="switch"
          />
        </div>
      </div>

      <!-- 系统限制配置 -->
      <div class="bg-gray-900 rounded-xl p-6 border border-gray-800">
        <div class="flex items-center gap-3 mb-6">
          <div class="w-10 h-10 rounded-lg bg-red-600/20 flex items-center justify-center">
            <UIcon name="i-heroicons-shield-check" class="w-5 h-5 text-red-400" />
          </div>
          <div>
            <h3 class="text-lg font-semibold text-white">系统限制</h3>
            <p class="text-sm text-gray-400">用户和资源限制配置</p>
          </div>
        </div>

        <div class="space-y-4">
          <ConfigItem
            label="每用户生命体上限"
            description="单个用户可创建的生命体数量"
            v-model="config.limits.maxEntitiesPerUser"
            type="number"
            :min="1"
            :max="100"
          />
          <ConfigItem
            label="API 请求限制"
            description="每分钟最大请求数"
            v-model="config.limits.apiRateLimit"
            type="number"
            :min="10"
            :max="1000"
            suffix="次/分钟"
          />
          <ConfigItem
            label="启用维护模式"
            description="开启后将限制用户访问"
            v-model="config.limits.maintenanceMode"
            type="switch"
          />
        </div>
      </div>

      <!-- 功能开关 -->
      <div class="bg-gray-900 rounded-xl p-6 border border-gray-800">
        <div class="flex items-center gap-3 mb-6">
          <div class="w-10 h-10 rounded-lg bg-indigo-600/20 flex items-center justify-center">
            <UIcon name="i-heroicons-adjustments-horizontal" class="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <h3 class="text-lg font-semibold text-white">功能开关</h3>
            <p class="text-sm text-gray-400">控制功能模块的启用状态</p>
          </div>
        </div>

        <div class="space-y-4">
          <ConfigItem
            label="启用社区功能"
            description="生命体社交和互动功能"
            v-model="config.features.enableCommunity"
            type="switch"
          />
          <ConfigItem
            label="启用报告生成"
            description="日报、周报、年报生成功能"
            v-model="config.features.enableReports"
            type="switch"
          />
          <ConfigItem
            label="启用用户干预"
            description="用户对生命体的干预功能"
            v-model="config.features.enableIntervention"
            type="switch"
          />
          <ConfigItem
            label="启用WebSocket"
            description="实时推送功能"
            v-model="config.features.enableWebSocket"
            type="switch"
          />
        </div>
      </div>
    </div>

    <!-- 保存按钮 -->
    <div class="mt-8 flex justify-end gap-4">
      <UButton
        color="gray"
        size="lg"
        @click="resetConfig"
      >
        重置为默认
      </UButton>
      <UButton
        color="purple"
        size="lg"
        :loading="saving"
        @click="saveConfig"
      >
        保存配置
      </UButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const saving = ref(false)

const modelOptions = [
  { label: 'GPT-4', value: 'gpt-4' },
  { label: 'GPT-3.5 Turbo', value: 'gpt-3.5-turbo' },
  { label: 'Claude 3', value: 'claude-3' },
  { label: 'Gemini Pro', value: 'gemini-pro' }
]

const config = ref({
  timeEngine: {
    accelerationRatio: 100,
    tickInterval: 60,
    autoAdvance: true
  },
  eventGeneration: {
    frequency: 5,
    socialProbability: 30,
    enableRandomEvents: true
  },
  aiGeneration: {
    model: 'gpt-3.5-turbo',
    temperature: 0.7,
    maxTokens: 1000
  },
  memory: {
    shortTermCapacity: 100,
    compressionThreshold: 80,
    autoCompression: true
  },
  limits: {
    maxEntitiesPerUser: 10,
    apiRateLimit: 100,
    maintenanceMode: false
  },
  features: {
    enableCommunity: true,
    enableReports: true,
    enableIntervention: true,
    enableWebSocket: true
  }
})

const saveConfig = async () => {
  saving.value = true
  try {
    await $fetch('/api/admin/config', {
      method: 'PUT',
      body: config.value
    })
    // 显示成功提示
  } catch (error) {
    console.error('Failed to save config:', error)
  } finally {
    saving.value = false
  }
}

const resetConfig = async () => {
  try {
    const response = await $fetch('/api/admin/config/default')
    config.value = response
  } catch (error) {
    console.error('Failed to reset config:', error)
  }
}

const fetchConfig = async () => {
  try {
    const response = await $fetch('/api/admin/config')
    config.value = response
  } catch (error) {
    console.error('Failed to fetch config:', error)
  }
}

onMounted(() => {
  fetchConfig()
})
</script>

