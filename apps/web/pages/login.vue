<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full space-y-8">
      <div>
        <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900 dark:text-white">
          登录到 Double Soulforge
        </h2>
        <p class="mt-2 text-center text-sm text-gray-600 dark:text-gray-400">
          还没有账号？
          <NuxtLink to="/register" class="font-medium text-primary-600 hover:text-primary-500">
            立即注册
          </NuxtLink>
        </p>
      </div>
      
      <UForm :state="form" @submit="handleLogin" class="mt-8 space-y-6">
        <div class="rounded-md shadow-sm space-y-4">
          <UFormGroup label="邮箱" name="email" required>
            <UInput
              v-model="form.email"
              type="email"
              placeholder="your@email.com"
              :disabled="loading"
            />
          </UFormGroup>
          
          <UFormGroup label="密码" name="password" required>
            <UInput
              v-model="form.password"
              type="password"
              placeholder="••••••••"
              :disabled="loading"
            />
          </UFormGroup>
        </div>

        <div class="flex items-center justify-between">
          <div class="flex items-center">
            <UCheckbox v-model="form.remember" label="记住我" />
          </div>

          <div class="text-sm">
            <a href="#" class="font-medium text-primary-600 hover:text-primary-500">
              忘记密码？
            </a>
          </div>
        </div>

        <div>
          <UButton
            type="submit"
            block
            size="lg"
            :loading="loading"
            :disabled="loading"
          >
            登录
          </UButton>
        </div>

        <UAlert
          v-if="error"
          color="red"
          variant="soft"
          :title="error"
          :close-button="{ icon: 'i-heroicons-x-mark-20-solid', color: 'red', variant: 'link' }"
          @close="error = ''"
        />
      </UForm>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: false // 不使用默认布局
})

const { login } = useAuth()
const router = useRouter()

const form = reactive({
  email: '',
  password: '',
  remember: false
})

const loading = ref(false)
const error = ref('')

const handleLogin = async () => {
  loading.value = true
  error.value = ''
  
  try {
    await login(form.email, form.password)
    
    // 登录成功，跳转到首页或之前的页面
    const redirect = router.currentRoute.value.query.redirect as string
    router.push(redirect || '/')
  } catch (err: any) {
    error.value = err.data?.message || '登录失败，请检查邮箱和密码'
  } finally {
    loading.value = false
  }
}
</script>

