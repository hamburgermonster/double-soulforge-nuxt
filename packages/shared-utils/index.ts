/**
 * 格式化日期
 */
export function formatDate(date: Date | string, format: 'full' | 'date' | 'time' = 'full'): string {
  const d = typeof date === 'string' ? new Date(date) : date

  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')

  if (format === 'date') return `${year}-${month}-${day}`
  if (format === 'time') return `${hours}:${minutes}`
  return `${year}-${month}-${day} ${hours}:${minutes}`
}

/**
 * 计算相对时间
 */
export function timeAgo(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  const now = new Date()
  const seconds = Math.floor((now.getTime() - d.getTime()) / 1000)

  if (seconds < 60) return '刚刚'
  if (seconds < 3600) return `${Math.floor(seconds / 60)}分钟前`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}小时前`
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}天前`
  return formatDate(d, 'date')
}

/**
 * 虚拟时间转换 (1天现实 = 7天虚拟)
 */
export function realToVirtualTime(realDate: Date, accelerationRatio = 7): Date {
  const baseTime = new Date('2026-01-01').getTime()
  const elapsed = realDate.getTime() - baseTime
  return new Date(baseTime + elapsed * accelerationRatio)
}

export function virtualToRealTime(virtualDate: Date, accelerationRatio = 7): Date {
  const baseTime = new Date('2026-01-01').getTime()
  const elapsed = virtualDate.getTime() - baseTime
  return new Date(baseTime + elapsed / accelerationRatio)
}

/**
 * 生成唯一ID
 */
export function generateId(prefix = ''): string {
  const timestamp = Date.now().toString(36)
  const random = Math.random().toString(36).substring(2, 9)
  return prefix ? `${prefix}_${timestamp}${random}` : `${timestamp}${random}`
}

/**
 * 深度克隆
 */
export function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj))
}

/**
 * 防抖
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null

  return function (...args: Parameters<T>) {
    if (timeout) clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

/**
 * 节流
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean = false

  return function (...args: Parameters<T>) {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }
}

/**
 * 数值范围限制
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

/**
 * 随机整数
 */
export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

/**
 * 随机选择数组元素
 */
export function randomChoice<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)]
}

/**
 * 数组打乱
 */
export function shuffle<T>(array: T[]): T[] {
  const result = [...array]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

/**
 * 性格参数验证
 */
export function validatePersonalityParams(params: Record<string, number>): boolean {
  const keys = ['openness', 'conscientiousness', 'extraversion', 'agreeableness', 'neuroticism']
  return keys.every(key => {
    const value = params[key]
    return typeof value === 'number' && value >= 0 && value <= 100
  })
}

/**
 * 计算性格相似度 (余弦相似度)
 */
export function calculatePersonalitySimilarity(
  p1: Record<string, number>,
  p2: Record<string, number>
): number {
  const keys = Object.keys(p1)
  let dotProduct = 0
  let norm1 = 0
  let norm2 = 0

  keys.forEach(key => {
    dotProduct += p1[key] * p2[key]
    norm1 += p1[key] ** 2
    norm2 += p2[key] ** 2
  })

  return dotProduct / (Math.sqrt(norm1) * Math.sqrt(norm2))
}

/**
 * 格式化数字
 */
export function formatNumber(num: number, decimals = 0): string {
  return num.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

/**
 * 百分比格式化
 */
export function formatPercent(value: number, total: number, decimals = 1): string {
  return `${((value / total) * 100).toFixed(decimals)}%`
}
