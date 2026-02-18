<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full space-y-8">
      <div>
        <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900 dark:text-white">
          注册 Double Soulforge
        </h2>
        <p class="mt-2 text-center text-sm text-gray-600 dark:text-gray-400">
          已有账号？
          <NuxtLink to="/login" class="font-medium text-primary-600 hover:text-primary-500">
            立即登录
          </NuxtLink>
        </p>
      </div>
      
      <UForm :state="form" @submit="handleRegister" class="mt-8 space-y-6">
        <div class="rounded-md shadow-sm space-y-4">
          <UFormGroup label="用户名" name="username" required>
            <UInput
              v-model="form.username"
              type="text"
              placeholder="用户名"
              :disabled="loading"
            />
          </UFormGroup>
          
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
              placeholder="至少6位"
              :disabled="loading"
            />
          </UFormGroup>
          
          <UFormGroup label="确认密码" name="confirmPassword" required>
            <UInput
              v-model="form.confirmPassword"
              type="password"
              placeholder="再次输入密码"
              :disabled="loading"
            />
          </UFormGroup>
        </div>

        <div class="flex items-center">
          <UCheckbox v-model="form.agree" label="我同意服务条款和隐私政策" />
        </div>

        <div>
          <UButton
            type="submit"
            block
            size="lg"
            :loading="loading"
            :disabled="loading || !form.agree"
          >
            注册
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

const { register } = useAuth()
const router = useRouter()

const form = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
  agree: false
})

const loading = ref(false)
const error = ref('')

const handleRegister = async () => {
  // 验证密码
  if (form.password !== form.confirmPassword) {
    error.value = '两次输入的密码不一致'
    return
  }
  
  if (form.password.length < 6) {
    error.value = '密码至少需要6位'
    return
  }
  
  if (!form.agree) {
    error.value = '请同意服务条款和隐私政策'
    return
  }
  
  loading.value = true
  error.value = ''
  
  try {
    await register(form.email, form.username, form.password)
    
    // 注册成功，跳转到首页
    router.push('/')
  } catch (err: any) {
    error.value = err.data?.message || '注册失败，请稍后重试'
  } finally {
    loading.value = false
  }
}
</script>

