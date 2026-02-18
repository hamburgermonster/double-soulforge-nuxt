// 导出所有 Worker
export { EvolutionWorker, evolutionWorker } from './evolution.worker'
export { MemoryWorker, memoryWorker } from './memory.worker'
export { EventWorker, eventWorker } from './event.worker'

/**
 * 启动所有 Worker
 */
export function startAllWorkers() {
  console.log('Starting all workers...')

  // Workers 会在导入时自动启动
  // 这里只是确保它们被加载

  console.log('All workers started')
}

/**
 * 关闭所有 Worker
 */
export async function stopAllWorkers() {
  console.log('Stopping all workers...')

  const { evolutionWorker } = await import('./evolution.worker')
  const { memoryWorker } = await import('./memory.worker')
  const { eventWorker } = await import('./event.worker')

  await Promise.all([evolutionWorker.close(), memoryWorker.close(), eventWorker.close()])

  console.log('All workers stopped')
}
