<template>
  <div class="space-y-4">
    <div class="flex items-start justify-between">
      <div class="flex-1">
        <label class="block text-sm font-medium text-white mb-1">
          {{ label }}
        </label>
        <p class="text-xs text-gray-400">{{ description }}</p>
      </div>
      
      <div class="ml-4">
        <!-- Switch -->
        <UToggle
          v-if="type === 'switch'"
          :model-value="modelValue"
          @update:model-value="$emit('update:modelValue', $event)"
        />
        
        <!-- Number Input -->
        <div v-else-if="type === 'number'" class="flex items-center gap-2">
          <UInput
            :model-value="modelValue"
            @update:model-value="$emit('update:modelValue', Number($event))"
            type="number"
            :min="min"
            :max="max"
            class="w-32"
          />
          <span v-if="suffix" class="text-sm text-gray-400">{{ suffix }}</span>
        </div>
        
        <!-- Slider -->
        <div v-else-if="type === 'slider'" class="w-48">
          <div class="flex items-center gap-3 mb-2">
            <input
              type="range"
              :value="modelValue"
              @input="$emit('update:modelValue', Number(($event.target as HTMLInputElement).value))"
              :min="min"
              :max="max"
              :step="step || 1"
              class="flex-1"
            />
            <span class="text-sm text-white w-12 text-right">{{ modelValue }}{{ suffix }}</span>
          </div>
        </div>
        
        <!-- Select -->
        <USelectMenu
          v-else-if="type === 'select'"
          :model-value="modelValue"
          @update:model-value="$emit('update:modelValue', $event)"
          :options="options"
          class="w-48"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  label: string
  description: string
  modelValue: any
  type: 'switch' | 'number' | 'slider' | 'select'
  min?: number
  max?: number
  step?: number
  suffix?: string
  options?: any[]
}>()

defineEmits<{
  'update:modelValue': [value: any]
}>()
</script>

