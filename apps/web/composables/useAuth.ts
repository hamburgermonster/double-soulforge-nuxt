// 认证相关的 Composable
export const useAuth = () => {
  const token = useCookie('token')
  const user = useState<any>('user', () => null)
  const router = useRouter()
  
  // 是否已认证
  const isAuthenticated = computed(() => !!token.value)
  
  // 登录
  const login = async (email: string, password: string) => {
    try {
      const { data } = await $fetch('/api/auth/login', {
        method: 'POST',
        body: { email, password }
      })
      
      token.value = data.token
      user.value = data.user
      
      return data.user
    } catch (error: any) {
      console.error('登录失败:', error)
      throw error
    }
  }
  
  // 注册
  const register = async (email: string, username: string, password: string) => {
    try {
      const { data } = await $fetch('/api/auth/register', {
        method: 'POST',
        body: { email, username, password }
      })
      
      token.value = data.token
      user.value = data.user
      
      return data.user
    } catch (error: any) {
      console.error('注册失败:', error)
      throw error
    }
  }
  
  // 登出
  const logout = async () => {
    try {
      await $fetch('/api/auth/logout', {
        method: 'POST'
      })
    } catch (error) {
      console.error('登出失败:', error)
    } finally {
      token.value = null
      user.value = null
      router.push('/login')
    }
  }
  
  // 获取当前用户信息
  const fetchUser = async () => {
    if (!token.value) {
      return null
    }
    
    try {
      const { data } = await $fetch('/api/auth/me', {
        headers: {
          Authorization: `Bearer ${token.value}`
        }
      })
      
      user.value = data
      return data
    } catch (error) {
      console.error('获取用户信息失败:', error)
      // Token 可能已过期，清除
      token.value = null
      user.value = null
      return null
    }
  }
  
  // 刷新 Token
  const refreshToken = async () => {
    try {
      const { data } = await $fetch('/api/auth/refresh', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token.value}`
        }
      })
      
      token.value = data.token
      return data.token
    } catch (error) {
      console.error('刷新 Token 失败:', error)
      // 刷新失败，清除认证信息
      token.value = null
      user.value = null
      throw error
    }
  }
  
  // 要求认证（用于页面组件）
  const requireAuth = () => {
    if (!isAuthenticated.value) {
      router.push('/login')
      throw new Error('需要登录')
    }
  }
  
  return {
    token,
    user,
    isAuthenticated,
    login,
    register,
    logout,
    fetchUser,
    refreshToken,
    requireAuth
  }
}

