# 阿里云向量数据库配置指南

## 📋 概述

本项目已从 Pinecone 迁移到阿里云向量数据库。本文档说明如何配置和使用阿里云向量数据库。

---

## ✅ 关于 Collection 配置

### **问题：需要在阿里云创建 Collection 吗？**

**答案：是的，需要创建 Collection。**

Collection 是阿里云向量数据库中的基本存储单位，类似于关系数据库中的表。在使用向量数据库之前，必须先创建 Collection。

---

## 🔧 配置步骤

### 步骤 1: 在阿里云控制台创建 Collection

1. **登录阿里云控制台**
   - 访问：https://ecs.console.aliyun.com/
   - 进入向量数据库服务

2. **创建 Cluster（如果还没有）**
   - Cluster 名称：`double-soulforge`
   - 区域：选择你所在的区域

3. **在 Cluster 中创建 Collection**
   - Collection 名称：`memories`（或你自定义的名称）
   - **向量维度**：`1536`（Moonshot embedding 的维度）
   - **相似度算法**：选择 `cosine`（余弦相似度）
   - **索引类型**：选择 `HNSW`（推荐）或 `FLAT`

### 步骤 2: 配置环境变量

在项目根目录的 `.env` 文件中配置：

```env
# 阿里云向量数据库配置
ALIBABA_VECTOR_DB_API_KEY="sk-AdyePnJdguO9yHi4YAjx73iKbsDKc051EC4F00C7711F19B181A8537A3FEA6"
ALIBABA_VECTOR_DB_CLUSTER="double-soulforge"
ALIBABA_VECTOR_DB_COLLECTION="memories"
```

### 步骤 3: 确认 API Endpoint

根据阿里云向量数据库的文档，API endpoint 格式通常是：

```
https://{cluster-name}.vector-database.aliyuncs.com
```

如果 endpoint 不同，需要修改 `apps/web/server/vector/client.ts` 中的 `baseUrl`。

---

## 📝 Collection 配置参数说明

### 必需参数

- **name**: Collection 名称，例如 `memories`
- **dimension**: 向量维度，必须与 embedding 模型的输出维度一致
  - Moonshot `text-embedding-v1`: 1536 维
  - 请根据实际使用的模型调整

### 可选参数

- **metric**: 相似度算法
  - `cosine`: 余弦相似度（推荐）
  - `euclidean`: 欧氏距离
  - `dot_product`: 点积

- **index_type**: 索引类型
  - `HNSW`: 分层导航小世界图（推荐，查询速度快）
  - `FLAT`: 暴力搜索（准确但慢）

---

## 🔍 如何确认 Collection 是否创建成功

### 方法 1: 通过阿里云控制台

1. 登录阿里云控制台
2. 进入向量数据库服务
3. 选择 Cluster `double-soulforge`
4. 查看 Collection 列表，确认 `memories` 已创建

### 方法 2: 通过 API 测试

创建测试脚本 `test-vector-db.ts`:

```typescript
import { getIndex } from './apps/web/server/vector/client'

async function test() {
  try {
    const index = getIndex('memories')
    const stats = await index.describeIndexStats()
    console.log('✅ Collection 连接成功:', stats)
  } catch (error) {
    console.error('❌ Collection 连接失败:', error)
  }
}

test()
```

运行：

```bash
tsx test-vector-db.ts
```

---

## 🚀 使用示例

### 存储向量

```typescript
import { getIndex } from '~/server/vector/client'

const index = getIndex('memories')

await index.upsert([
  {
    id: 'memory-1',
    values: [0.1, 0.2, ...], // 1536维向量
    metadata: {
      entityId: 'entity-1',
      content: '记忆内容...'
    }
  }
])
```

### 搜索相似向量

```typescript
const results = await index.query({
  vector: queryVector, // 1536维查询向量
  topK: 10,
  filter: {
    entityId: { $eq: 'entity-1' }
  },
  includeMetadata: true
})
```

---

## ⚠️ 注意事项

1. **向量维度必须一致**
   - Collection 的 dimension 必须与 embedding 模型的输出维度一致
   - 当前配置为 1536 维（Moonshot embedding）

2. **API Endpoint 可能不同**
   - 如果遇到连接错误，请检查阿里云文档中的实际 endpoint
   - 可能需要修改 `client.ts` 中的 `baseUrl`

3. **API Key 权限**
   - 确保 API Key 有创建、读取、更新、删除 Collection 的权限

4. **Collection 名称**
   - 如果使用不同的 Collection 名称，记得更新环境变量 `ALIBABA_VECTOR_DB_COLLECTION`

---

## 🐛 常见问题

### Q1: 连接失败，提示 Collection 不存在

**解决方案**:

1. 确认在阿里云控制台已创建 Collection
2. 检查 Collection 名称是否与环境变量一致
3. 确认 API Key 有访问权限

### Q2: 向量维度不匹配

**错误信息**: `Vector dimension mismatch`

**解决方案**:

1. 检查 Collection 的 dimension 配置
2. 确认 embedding 模型的输出维度
3. 重新创建 Collection 或使用正确的维度

### Q3: API Endpoint 错误

**解决方案**:

1. 查看阿里云向量数据库文档，确认正确的 endpoint
2. 修改 `apps/web/server/vector/client.ts` 中的 `baseUrl`

---

## 📚 参考资源

- [阿里云向量数据库文档](https://help.aliyun.com/product/xxx.html)
- [Moonshot AI 文档](https://platform.moonshot.cn/docs/overview)

---

**最后更新**: 2026年2月16日
