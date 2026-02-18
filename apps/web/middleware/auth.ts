// 前端路由认证中间件
export default defineNuxtRouteMiddleware((to) => {
  // 获取 Token
  const token = useCookie('token')
  
  // 定义需要认证的路由
  const protectedRoutes = [
    '/entity',
    '/community',
    '/report',
    '/intervention'
  ]
  
  // 检查当前路由是否需要认证
  const needsAuth = protectedRoutes.some(route => to.path.startsWith(route))
  
  // 如果是受保护的路由且没有 Token，重定向到登录页
  if (needsAuth && !token.value) {
    return navigateTo('/login')
  }
  
  // 如果已登录且访问登录页，重定向到首页
  if (token.value && to.path === '/login') {
    return navigateTo('/')
  }
})

