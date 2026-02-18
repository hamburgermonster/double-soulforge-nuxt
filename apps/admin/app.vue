<template>
  <div class="min-h-screen bg-gray-950">
    <NuxtRouteAnnouncer />
    
    <!-- 侧边栏 -->
    <aside class="fixed left-0 top-0 h-full w-64 bg-gray-900 border-r border-gray-800 z-10">
      <div class="p-6">
        <h1 class="text-xl font-bold text-white mb-1">Double Soulforge</h1>
        <p class="text-sm text-gray-400">管理后台</p>
      </div>

      <nav class="px-3">
        <NuxtLink
          v-for="item in menuItems"
          :key="item.path"
          :to="item.path"
          class="flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 transition-colors"
          :class="isActive(item.path) ? 'bg-purple-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'"
        >
          <UIcon :name="item.icon" class="w-5 h-5" />
          <span>{{ item.label }}</span>
        </NuxtLink>
      </nav>

      <div class="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-800">
        <div class="flex items-center gap-3 px-3 py-2">
          <div class="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center">
            <UIcon name="i-heroicons-user-20-solid" class="w-5 h-5 text-white" />
          </div>
          <div class="flex-1">
            <p class="text-sm font-medium text-white">管理员</p>
            <p class="text-xs text-gray-400">admin@soulforge.com</p>
          </div>
        </div>
      </div>
    </aside>

    <!-- 主内容区 -->
    <main class="ml-64 min-h-screen">
      <div class="p-8">
        <NuxtPage />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()

const menuItems = [
  { path: '/', label: '数据监控', icon: 'i-heroicons-chart-bar-20-solid' },
  { path: '/moderation', label: '内容审核', icon: 'i-heroicons-shield-check-20-solid' },
  { path: '/config', label: '系统配置', icon: 'i-heroicons-cog-6-tooth-20-solid' },
  { path: '/users', label: '用户管理', icon: 'i-heroicons-users-20-solid' },
  { path: '/entities', label: '生命体管理', icon: 'i-heroicons-cube-20-solid' },
  { path: '/logs', label: '系统日志', icon: 'i-heroicons-document-text-20-solid' }
]

const isActive = (path: string) => {
  if (path === '/') {
    return route.path === '/'
  }
  return route.path.startsWith(path)
}

useHead({
  titleTemplate: (title) => title ? `${title} - Double Soulforge 管理后台` : 'Double Soulforge 管理后台'
})
</script>
