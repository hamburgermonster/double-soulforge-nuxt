export default defineEventHandler(async () => {
  return {
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString()
  }
})

