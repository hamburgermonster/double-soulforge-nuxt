# 迁移总结：OpenAI → Moonshot AI，Pinecone → 阿里云向量数据库

## 📋 修改概览

本次迁移完成了以下三个主要任务：

1. ✅ **替换 OpenAI 为 Moonshot AI**
2. ✅ **替换 Pinecone 为阿里云向量数据库**
3. ✅ **创建测试数据种子脚本**

---

## 🔄 修改详情

### 1. OpenAI → Moonshot AI

#### 修改的文件：

1. **`apps/web/server/services/content-gen.service.ts`**
   - 将所有 OpenAI API 调用改为 Moonshot API
   - 更新 API endpoint: `https://api.openai.com` → `https://api.moonshot.cn`
   - 更新环境变量: `OPENAI_API_KEY` → `MOONSHOT_API_KEY`
   - 更新模型名称: `gpt-4-turbo-preview` → `moonshot-v1-8k`

2. **`apps/web/server/vector/embedding.service.ts`**
   - 将 OpenAI Embedding API 改为 Moonshot Embedding API
   - 更新 API endpoint
   - 更新模型名称: `text-embedding-3-small` → `text-embedding-v1`

#### 环境变量变更：

```env
# 旧配置
OPENAI_API_KEY="sk-..."
OPENAI_MODEL="gpt-4-turbo-preview"

# 新配置
MOONSHOT_API_KEY="sk-uFReuqB02UJvZlREsZj2Ne59Rkm2dP3AE1SRLKSayKmswcjh"
MOONSHOT_PROJECT_ID="ak-f8ckey541r4i11auopsi"
MOONSHOT_PROJECT_NAME="double-soulforge"
MOONSHOT_MODEL="moonshot-v1-8k"
```

---

### 2. Pinecone → 阿里云向量数据库

#### 修改的文件：

1. **`apps/web/server/vector/client.ts`** (完全重写)
   - 移除 Pinecone SDK 依赖
   - 实现阿里云向量数据库客户端
   - 保持与 Pinecone 兼容的 API 接口（`index()`, `upsert()`, `query()` 等）

2. **`apps/web/server/vector/memory.vector.ts`**
   - 更新环境变量引用: `PINECONE_INDEX_NAME` → `ALIBABA_VECTOR_DB_COLLECTION`

3. **`apps/web/server/vector/index.ts`**
   - 更新导出，保持向后兼容

4. **`apps/web/nuxt.config.ts`**
   - 更新 runtimeConfig，移除 Pinecone 相关配置
   - 添加阿里云向量数据库配置

5. **`package.json`**
   - 移除 `@pinecone-database/pinecone` 依赖

#### 环境变量变更：

```env
# 旧配置
PINECONE_API_KEY="..."
PINECONE_ENVIRONMENT="us-east-1-aws"
PINECONE_INDEX_NAME="soulforge-memories"

# 新配置
ALIBABA_VECTOR_DB_API_KEY="sk-AdyePnJdguO9yHi4YAjx73iKbsDKc051EC4F00C7711F19B181A8537A3FEA6"
ALIBABA_VECTOR_DB_CLUSTER="double-soulforge"
ALIBABA_VECTOR_DB_COLLECTION="memories"
```

---

### 3. 测试数据

#### 修改的文件：

1. **`prisma/seed.ts`**
   - 增强测试数据，创建 4 个生命体（小智、艾莉、学者、梦想家）
   - 添加更多事件、关系和记忆
   - 创建测试用户

#### 测试数据包括：

- ✅ 1 个测试用户
- ✅ 4 个生命体（不同原型）
- ✅ 5 个事件
- ✅ 3 个关系
- ✅ 4 个记忆

---

## 🚀 使用步骤

### 1. 更新环境变量

复制 `.env.example` 到 `.env` 并填入你的配置：

```bash
cp .env.example .env
```

### 2. 在阿里云创建 Collection

**重要：** 在使用向量数据库之前，必须在阿里云控制台创建 Collection。

**步骤：**

1. 登录阿里云控制台
2. 进入向量数据库服务
3. 选择 Cluster: `double-soulforge`
4. 创建 Collection:
   - 名称: `memories`
   - 维度: `1536`（Moonshot embedding 维度）
   - 相似度算法: `cosine`
   - 索引类型: `HNSW`（推荐）

详细说明请参考：`doc/aliyun-vector-db-setup.md`

### 3. 安装依赖

```bash
pnpm install
```

### 4. 初始化数据库

```bash
# 生成 Prisma Client
pnpm db:generate

# 推送数据库 Schema
pnpm db:push

# 运行种子脚本创建测试数据
pnpm db:seed
```

### 5. 启动开发服务器

```bash
pnpm dev
```

---

## ⚠️ 重要注意事项

### 关于阿里云向量数据库 Collection

**问题：需要在阿里云创建 Collection 吗？**

**答案：是的，必须创建！**

Collection 是向量数据库的基本存储单位，类似于关系数据库中的表。在使用之前必须：

1. **在阿里云控制台创建 Collection**
   - Cluster: `double-soulforge`
   - Collection: `memories`（或自定义名称）
   - 维度: `1536`
   - 相似度算法: `cosine`

2. **配置环境变量**

   ```env
   ALIBABA_VECTOR_DB_COLLECTION="memories"
   ```

3. **确认 API Endpoint**
   - 默认: `https://double-soulforge.vector-database.aliyuncs.com`
   - 如果不同，需要修改 `apps/web/server/vector/client.ts` 中的 `baseUrl`

详细配置指南请查看：`doc/aliyun-vector-db-setup.md`

---

## 🔍 API 兼容性

为了保持代码兼容性，新的阿里云向量数据库客户端实现了与 Pinecone 相同的接口：

```typescript
// 这些 API 调用方式保持不变
const index = getIndex('memories')
await index.upsert([...])
await index.query({...})
await index.deleteOne(id)
```

因此，使用向量数据库的其他代码（如 `memory.vector.ts`）无需修改。

---

## 📝 环境变量完整列表

```env
# 数据库
DATABASE_URL="postgresql://..."

# Redis
REDIS_URL="redis://..."

# Moonshot AI
MOONSHOT_API_KEY="sk-..."
MOONSHOT_PROJECT_ID="ak-..."
MOONSHOT_PROJECT_NAME="double-soulforge"
MOONSHOT_MODEL="moonshot-v1-8k"

# 阿里云向量数据库
ALIBABA_VECTOR_DB_API_KEY="sk-..."
ALIBABA_VECTOR_DB_CLUSTER="double-soulforge"
ALIBABA_VECTOR_DB_COLLECTION="memories"

# 其他
JWT_SECRET="..."
NODE_ENV="development"
```

---

## 🐛 故障排除

### 1. Moonshot API 调用失败

- 检查 `MOONSHOT_API_KEY` 是否正确
- 确认 API Key 有足够的额度
- 查看 Moonshot 文档确认 API endpoint 和模型名称

### 2. 阿里云向量数据库连接失败

- 确认已在控制台创建 Collection
- 检查 Collection 名称是否与环境变量一致
- 确认 API Key 有访问权限
- 检查 API endpoint 是否正确

### 3. 向量维度不匹配

- 确认 Collection 的 dimension 为 1536
- 确认 Moonshot embedding 模型输出维度为 1536

---

## ✅ 验证清单

- [ ] 环境变量已配置
- [ ] 阿里云 Collection 已创建
- [ ] 依赖已安装（`pnpm install`）
- [ ] 数据库已初始化（`pnpm db:push`）
- [ ] 测试数据已创建（`pnpm db:seed`）
- [ ] 开发服务器可以启动（`pnpm dev`）

---

## 📚 相关文档

- [阿里云向量数据库配置指南](./aliyun-vector-db-setup.md)
- [Moonshot AI 文档](https://platform.moonshot.cn/docs/overview)
- [环境变量配置指南](./environment-setup-guide.md)

---

**迁移完成时间**: 2026年2月16日  
**迁移状态**: ✅ 已完成
