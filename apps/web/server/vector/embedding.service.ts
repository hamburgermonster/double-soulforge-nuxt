/**
 * 向量化服务
 * 将文本转换为向量
 */
export class EmbeddingService {
  private apiKey: string
  private model: string

  constructor() {
    this.apiKey = process.env.MOONSHOT_API_KEY || ''
    this.model = 'text-embedding-v1' // Moonshot embedding模型
  }

  /**
   * 生成文本向量
   */
  async generateEmbedding(text: string): Promise<number[]> {
    if (!this.apiKey) {
      console.warn('Moonshot API key not configured, returning mock embedding')
      return this.generateMockEmbedding()
    }

    try {
      const response = await fetch('https://api.moonshot.cn/v1/embeddings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          input: text,
          model: this.model
        })
      })

      if (!response.ok) {
        throw new Error(`Moonshot API error: ${response.statusText}`)
      }

      const data = await response.json()
      return data.data[0].embedding
    } catch (error) {
      console.error('Error generating embedding:', error)
      return this.generateMockEmbedding()
    }
  }

  /**
   * 批量生成文本向量
   */
  async generateBatchEmbeddings(texts: string[]): Promise<number[][]> {
    if (!this.apiKey) {
      console.warn('Moonshot API key not configured, returning mock embeddings')
      return texts.map(() => this.generateMockEmbedding())
    }

    try {
      const response = await fetch('https://api.moonshot.cn/v1/embeddings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          input: texts,
          model: this.model
        })
      })

      if (!response.ok) {
        throw new Error(`Moonshot API error: ${response.statusText}`)
      }

      const data = await response.json()
      return data.data.map((item: any) => item.embedding)
    } catch (error) {
      console.error('Error generating batch embeddings:', error)
      return texts.map(() => this.generateMockEmbedding())
    }
  }

  /**
   * 生成模拟向量（用于开发环境）
   */
  private generateMockEmbedding(dimension: number = 1536): number[] {
    return Array.from({ length: dimension }, () => Math.random() * 2 - 1)
  }

  /**
   * 计算余弦相似度
   */
  cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) {
      throw new Error('Vectors must have the same length')
    }

    let dotProduct = 0
    let normA = 0
    let normB = 0

    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i]
      normA += a[i] * a[i]
      normB += b[i] * b[i]
    }

    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB))
  }
}

// 导出单例
export const embeddingService = new EmbeddingService()
