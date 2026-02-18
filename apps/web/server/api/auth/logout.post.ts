export default defineEventHandler(async event => {
  // 删除 Cookie
  deleteCookie(event, 'token')

  return {
    success: true,
    message: '登出成功'
  }
})

