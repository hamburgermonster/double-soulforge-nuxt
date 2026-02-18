import { realToVirtualTime, virtualToRealTime } from 'shared-utils'

/**
 * 虚拟时间配置
 */
export interface TimeConfig {
  accelerationRatio: number // 时间加速比 (默认 7)
  baseTime: Date // 基准时间
}

/**
 * 时间推进器
 * 管理虚拟时间的推进和计算
 */
export class TimeEngine {
  private config: TimeConfig
  private isRunning: boolean = false
  private intervalId?: NodeJS.Timeout

  constructor(config?: Partial<TimeConfig>) {
    this.config = {
      accelerationRatio:
        config?.accelerationRatio || parseInt(process.env.TIME_ACCELERATION_RATIO || '7'),
      baseTime: config?.baseTime || new Date('2026-01-01')
    }
  }

  /**
   * 获取当前虚拟时间
   */
  getCurrentVirtualTime(): Date {
    return realToVirtualTime(new Date(), this.config.accelerationRatio)
  }

  /**
   * 现实时间转虚拟时间
   */
  toVirtualTime(realTime: Date): Date {
    return realToVirtualTime(realTime, this.config.accelerationRatio)
  }

  /**
   * 虚拟时间转现实时间
   */
  toRealTime(virtualTime: Date): Date {
    return virtualToRealTime(virtualTime, this.config.accelerationRatio)
  }

  /**
   * 计算虚拟时间差（天数）
   */
  getVirtualDaysDiff(startTime: Date, endTime: Date): number {
    const diff = endTime.getTime() - startTime.getTime()
    return Math.floor(diff / (1000 * 60 * 60 * 24))
  }

  /**
   * 计算虚拟时间差（小时）
   */
  getVirtualHoursDiff(startTime: Date, endTime: Date): number {
    const diff = endTime.getTime() - startTime.getTime()
    return Math.floor(diff / (1000 * 60 * 60))
  }

  /**
   * 获取虚拟时间范围
   */
  getVirtualTimeRange(days: number): { start: Date; end: Date } {
    const end = this.getCurrentVirtualTime()
    const start = new Date(end.getTime() - days * 24 * 60 * 60 * 1000)
    return { start, end }
  }

  /**
   * 检查是否到达虚拟时间点
   */
  hasReachedVirtualTime(targetTime: Date): boolean {
    const current = this.getCurrentVirtualTime()
    return current >= targetTime
  }

  /**
   * 计算到达虚拟时间点需要的现实时间
   */
  getRealTimeToReach(targetVirtualTime: Date): Date {
    return this.toRealTime(targetVirtualTime)
  }

  /**
   * 启动时间推进器（定时触发事件）
   */
  start(callback: (virtualTime: Date) => void | Promise<void>, intervalMs: number = 60000) {
    if (this.isRunning) {
      console.warn('TimeEngine is already running')
      return
    }

    this.isRunning = true
    console.log(`TimeEngine started with ${this.config.accelerationRatio}x acceleration`)

    // 立即执行一次
    callback(this.getCurrentVirtualTime())

    // 定时执行
    this.intervalId = setInterval(() => {
      const virtualTime = this.getCurrentVirtualTime()
      callback(virtualTime)
    }, intervalMs)
  }

  /**
   * 停止时间推进器
   */
  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId)
      this.intervalId = undefined
    }
    this.isRunning = false
    console.log('TimeEngine stopped')
  }

  /**
   * 获取时间推进器状态
   */
  getStatus() {
    return {
      isRunning: this.isRunning,
      accelerationRatio: this.config.accelerationRatio,
      currentVirtualTime: this.getCurrentVirtualTime(),
      currentRealTime: new Date()
    }
  }

  /**
   * 更新加速比
   */
  setAccelerationRatio(ratio: number) {
    this.config.accelerationRatio = ratio
    console.log(`TimeEngine acceleration ratio updated to ${ratio}x`)
  }

  /**
   * 获取加速比
   */
  getAccelerationRatio(): number {
    return this.config.accelerationRatio
  }

  /**
   * 格式化虚拟时间显示
   */
  formatVirtualTime(virtualTime: Date): string {
    return virtualTime.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  /**
   * 计算虚拟年龄（从创建时间到现在）
   */
  calculateVirtualAge(createdAt: Date): {
    days: number
    hours: number
    totalHours: number
  } {
    const virtualCreatedAt = this.toVirtualTime(createdAt)
    const currentVirtual = this.getCurrentVirtualTime()

    const totalHours = this.getVirtualHoursDiff(virtualCreatedAt, currentVirtual)
    const days = Math.floor(totalHours / 24)
    const hours = totalHours % 24

    return {
      days,
      hours,
      totalHours
    }
  }

  /**
   * 预测未来虚拟时间点
   */
  predictFutureVirtualTime(hoursFromNow: number): Date {
    const currentVirtual = this.getCurrentVirtualTime()
    return new Date(currentVirtual.getTime() + hoursFromNow * 60 * 60 * 1000)
  }

  /**
   * 检查是否在虚拟时间范围内
   */
  isInVirtualTimeRange(time: Date, start: Date, end: Date): boolean {
    return time >= start && time <= end
  }
}

// 导出单例
export const timeEngine = new TimeEngine()
