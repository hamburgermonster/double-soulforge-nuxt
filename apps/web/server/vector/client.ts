/**
 * 阿里云向量数据库客户端
 * 替换原来的Pinecone
 */

const apiKey = process.env.ALIBABA_VECTOR_DB_API_KEY || ''
const cluster = process.env.ALIBABA_VECTOR_DB_CLUSTER || 'double-soulforge'
const baseUrl =
  process.env.ALIBABA_VECTOR_DB_ENDPOINT || `https://${cluster}.vector-database.aliyuncs.com`

// 阿里云向量数据库客户端单例
const globalForVectorDB = globalThis as unknown as {
  vectorDB: any | undefined
}

/**
 * 获取Collection名称
 */
export const getCollectionName = (collectionName?: string) => {
  return collectionName || process.env.ALIBABA_VECTOR_DB_COLLECTION || 'memories'
}

/**
 * 阿里云向量数据库API调用
 */
class AlibabaVectorDB {
  private apiKey: string
  private cluster: string
  private baseUrl: string

  constructor() {
    this.apiKey = apiKey
    this.cluster = cluster
    this.baseUrl = baseUrl
  }

  /**
   * 通用请求方法
   */
  private async request(endpoint: string, options: RequestInit = {}) {
    const url = `${this.baseUrl}${endpoint}`
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
        ...options.headers
      }
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`Alibaba Vector DB API error: ${response.status} - ${error}`)
    }

    return response.json()
  }

  /**
   * 获取Collection对象（兼容Pinecone的index接口）
   */
  index(collectionName: string) {
    return {
      /**
       * 插入或更新向量
       */
      upsert: async (vectors: Array<{ id: string; values: number[]; metadata?: any }>) => {
        const collection = getCollectionName(collectionName)
        return this.request(`/api/v1/collections/${collection}/documents`, {
          method: 'POST',
          body: JSON.stringify({
            documents: vectors.map(v => ({
              id: v.id,
              vector: v.values,
              metadata: v.metadata || {}
            }))
          })
        })
      },

      /**
       * 查询相似向量
       */
      query: async (params: {
        vector: number[]
        topK: number
        filter?: any
        includeMetadata?: boolean
      }) => {
        const collection = getCollectionName(collectionName)
        const response = await this.request(`/api/v1/collections/${collection}/search`, {
          method: 'POST',
          body: JSON.stringify({
            vector: params.vector,
            topK: params.topK,
            filter: params.filter,
            includeMetadata: params.includeMetadata !== false
          })
        })

        return {
          matches:
            response.results?.map((r: any) => ({
              id: r.id,
              score: r.score || r.similarity,
              metadata: r.metadata || {}
            })) || []
        }
      },

      /**
       * 删除单个向量
       */
      deleteOne: async (id: string) => {
        const collection = getCollectionName(collectionName)
        return this.request(`/api/v1/collections/${collection}/documents/${id}`, {
          method: 'DELETE'
        })
      },

      /**
       * 批量删除向量
       */
      deleteMany: async (ids: string[] | { [key: string]: any }) => {
        const collection = getCollectionName(collectionName)
        const documentIds = Array.isArray(ids) ? ids : []

        if (documentIds.length === 0) {
          // 如果是过滤条件，需要先查询再删除
          return { deleted: 0 }
        }

        return this.request(`/api/v1/collections/${collection}/documents/batch`, {
          method: 'DELETE',
          body: JSON.stringify({ ids: documentIds })
        })
      },

      /**
       * 获取索引统计信息
       */
      describeIndexStats: async () => {
        const collection = getCollectionName(collectionName)
        const response = await this.request(`/api/v1/collections/${collection}/stats`)
        return {
          totalVectorCount: response.totalVectors || 0,
          dimension: response.dimension || 1536
        }
      }
    }
  }
}

export const vectorDB = globalForVectorDB.vectorDB ?? new AlibabaVectorDB()

if (process.env.NODE_ENV !== 'production') {
  globalForVectorDB.vectorDB = vectorDB
}

// 获取Collection（兼容原来的getIndex函数）
export const getIndex = (collectionName?: string) => {
  const name = collectionName || getCollectionName()
  return vectorDB.index(name)
}

// 为了兼容性，也导出为pinecone
export const pinecone = vectorDB

export default vectorDB
