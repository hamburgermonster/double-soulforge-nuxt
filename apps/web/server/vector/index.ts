// 导出向量数据库客户端（兼容Pinecone接口）
export { default as vectorDB, default as pinecone, getIndex } from './client'

// 导出向量化服务
export { EmbeddingService, embeddingService } from './embedding.service'

// 导出记忆向量服务
export { MemoryVectorService, memoryVectorService, type MemoryMetadata } from './memory.vector'
