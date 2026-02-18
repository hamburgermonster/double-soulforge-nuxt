# Double Soulforge 开发计划

**项目名称**: Double Soulforge - 虚拟生命培育平台  
**创建日期**: 2026年2月16日  
**版本**: v1.0

---

## 📋 项目概述

Double Soulforge 是一个创新的虚拟生命培育平台，用户可以创建和培育自己的虚拟生命体，观察它们在虚拟社区中的成长、社交和进化。

### 核心特性

- 🧬 **生命体培育**: 创建具有独特性格的虚拟生命体
- 🌐 **虚拟社区**: 生命体在加速时间中自主社交和成长
- 📊 **成长追踪**: 完整的数据分析和可视化报告
- 🎨 **多模态生成**: AI 驱动的文本、图像、音频内容生成

---

## 🏗️ 技术架构

### 整体架构

```
┌─────────────────────────────────────────────────────────────┐
│                        用户层 (Client)                       │
├─────────────────────────────────────────────────────────────┤
│  Nuxt 3 App (SSR + SPA)                                     │
│  ├─ 培育箱界面 (Pinia状态管理)                                │
│  ├─ 社区观察镜 (WebGL/Canvas可视化)                          │
│  └─ 汇报中心 (PDF生成 + 分享卡片)                             │
└──────────────────────┬──────────────────────────────────────┘
                       │ HTTP / WebSocket
┌──────────────────────▼──────────────────────────────────────┐
│                    BFF 层 (Nuxt Server)                      │
│                     Nitro Engine                             │
├─────────────────────────────────────────────────────────────┤
│  API Routes (/server/api)                                   │
│  ├─ entity/*        生命体CRUD + 进化控制                    │
│  ├─ community/*     虚拟社区查询 + 事件订阅                   │
│  ├─ report/*        汇报生成 + 历史检索                      │
│  └─ intervention/*  用户干预接口                             │
│                                                              │
│  WebSocket Handler (/server/routes)                         │
│  └─ /ws/entity      实时生命体状态推送 (可选)                 │
└──────────────────────┬──────────────────────────────────────┘
                       │ 内部调用
┌──────────────────────▼──────────────────────────────────────┐
│                  服务层 (Service Layer)                      │
│              (Nuxt Server Utils / 独立服务)                   │
├─────────────────────────────────────────────────────────────┤
│  TimeEngine        虚拟时间推进器 (Cron + Queue)              │
│  AgentRuntime      多Agent运行时环境                         │
│  MemoryManager     记忆压缩与检索服务                        │
│  ContentGen        内容生成服务 (LLM + SD)                   │
└──────────────────────┬──────────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────────┐
│                      数据层 (Data)                           │
├─────────────────────────────────────────────────────────────┤
│  PostgreSQL  (主要业务数据)                                  │
│  ├─ entities      生命体基础信息 + 性格参数(JSONB)            │
│  ├─ events        事件日志表 (时序数据)                       │
│  └─ relationships 社交关系图谱                               │
│                                                              │
│  Redis       (缓存 + 队列 + 状态)                            │
│  ├─ BullMQ    离线进化任务队列                               │
│  ├─ Presence  用户在线状态                                   │
│  └─ Cache     热点数据缓存                                   │
│                                                              │
│  Pinecone    (向量数据库 - 长期记忆)                          │
│  └─ memories  记忆向量 + 元数据                              │
└─────────────────────────────────────────────────────────────┘
```

### 技术栈选型

| 层级     | 技术             | 版本  | 选型理由                                     |
| -------- | ---------------- | ----- | -------------------------------------------- |
| **前端** | Nuxt             | 4.x   | 全栈能力、SEO友好、文件路由、Nitro引擎高性能 |
| **UI**   | Nuxt UI          | 4.x   | 快速开发、暗黑模式支持、移动端适配           |
| **状态** | Pinia            | 2.x   | 类型安全、SSR兼容、Devtools支持              |
| **后端** | Nitro (内置)     | 2.x   | 边缘部署、自动代码分割、WebSocket支持        |
| **ORM**  | Prisma           | 5.x   | 类型安全、迁移管理、PostgreSQL专用优化       |
| **队列** | BullMQ           | 4.x   | 基于Redis、延迟任务、重试机制、监控UI        |
| **向量** | Pinecone SDK     | -     | 托管服务、低延迟、元数据过滤                 |
| **LLM**  | LangChain.js     | 0.1.x | 多模型抽象、记忆管理、Prompt工程             |
| **部署** | Docker + Coolify | -     | 自托管友好、自动HTTPS、Git部署               |

---

## 📅 开发阶段规划

### Phase 0: 项目基础搭建 (Week 1-2) ✅ 已完成

**目标**: 建立 Monorepo 架构和基础设施

**完成内容**:

- ✅ Monorepo 结构重组 (apps/web, apps/admin, packages)
- ✅ pnpm workspace 配置
- ✅ Docker Compose 环境 (PostgreSQL + Redis + BullMQ Board)
- ✅ Prisma Schema 设计
- ✅ ESLint + Prettier + Husky 配置
- ✅ Nuxt UI 集成
- ✅ 共享类型和工具函数包
- ✅ 项目文档完善

**交付物**:

- Monorepo 架构
- Docker 开发环境
- 数据库 Schema
- 开发规范配置

---

### Phase 1: 数据层建设 (Week 3-4)

**目标**: 完成核心数据模型和存储方案

#### 1.1 Prisma 数据访问层

**任务**:

- [ ] 创建 Prisma Client 单例
- [ ] 实现 Repository 模式
- [ ] 编写数据访问层 (DAL)
  - EntityRepository
  - EventRepository
  - RelationshipRepository
  - MemoryRepository
  - UserRepository
- [ ] 添加事务支持
- [ ] 实现软删除功能

**文件结构**:

```
apps/web/server/
├── database/
│   ├── client.ts           # Prisma Client 单例
│   ├── repositories/
│   │   ├── base.repository.ts
│   │   ├── entity.repository.ts
│   │   ├── event.repository.ts
│   │   ├── relationship.repository.ts
│   │   ├── memory.repository.ts
│   │   └── user.repository.ts
│   └── index.ts
```

#### 1.2 Redis 缓存层

**任务**:

- [ ] Redis Client 配置
- [ ] 缓存策略实现
  - 生命体热点数据缓存
  - 用户会话缓存
  - API 响应缓存
- [ ] 缓存失效策略
- [ ] 缓存预热机制

**文件结构**:

```
apps/web/server/
├── cache/
│   ├── client.ts           # Redis Client
│   ├── cache.service.ts    # 缓存服务
│   ├── strategies/
│   │   ├── entity.cache.ts
│   │   ├── user.cache.ts
│   │   └── api.cache.ts
│   └── index.ts
```

#### 1.3 BullMQ 队列系统

**任务**:

- [ ] BullMQ 配置
- [ ] 队列定义
  - 生命体进化队列
  - 事件生成队列
  - 记忆压缩队列
  - 报告生成队列
- [ ] Worker 实现
- [ ] 任务调度器

**文件结构**:

```
apps/web/server/
├── queue/
│   ├── client.ts           # BullMQ 配置
│   ├── queues/
│   │   ├── evolution.queue.ts
│   │   ├── event.queue.ts
│   │   ├── memory.queue.ts
│   │   └── report.queue.ts
│   ├── workers/
│   │   ├── evolution.worker.ts
│   │   ├── event.worker.ts
│   │   ├── memory.worker.ts
│   │   └── report.worker.ts
│   └── index.ts
```

#### 1.4 Pinecone 向量数据库

**任务**:

- [ ] Pinecone Client 配置
- [ ] 索引初始化
- [ ] 向量操作封装
  - 记忆向量存储
  - 相似度搜索
  - 元数据过滤
- [ ] 批量操作优化

**文件结构**:

```
apps/web/server/
├── vector/
│   ├── client.ts           # Pinecone Client
│   ├── memory.vector.ts    # 记忆向量操作
│   ├── embedding.service.ts # 向量化服务
│   └── index.ts
```

#### 1.5 数据库迁移和种子数据

**任务**:

- [ ] 创建初始迁移
- [ ] 编写种子数据脚本
  - 测试用户
  - 示例生命体
  - 初始事件
- [ ] 数据验证脚本

**文件结构**:

```
prisma/
├── migrations/
├── seed.ts                 # 种子数据
└── seed/
    ├── users.ts
    ├── entities.ts
    └── events.ts
```

#### 1.6 数据验证和类型安全

**任务**:

- [ ] Zod Schema 定义
- [ ] 输入验证中间件
- [ ] 类型守卫函数
- [ ] 数据转换工具

**文件结构**:

```
packages/shared-types/
├── schemas/
│   ├── entity.schema.ts
│   ├── event.schema.ts
│   ├── relationship.schema.ts
│   └── memory.schema.ts
└── validators/
    └── index.ts
```

**交付物**:

- ✅ 完整的数据访问层 (6个 Repository)
- ✅ Redis 缓存系统 (3个缓存策略)
- ✅ BullMQ 队列系统 (5个队列)
- ✅ Pinecone 向量存储
- ✅ 数据库迁移和种子数据
- ✅ Zod Schema 验证层

**完成报告**: [Phase 1 完成报告](./phase-1-completion-report.md)

---

### Phase 2: 服务层核心 (Week 5-7)

**目标**: 实现虚拟社区引擎和进化算法

#### 2.1 TimeEngine (虚拟时间推进器)

**任务**:

- [ ] 时间推进调度器
- [ ] 虚拟时间计算
- [ ] 事件触发机制
- [ ] 时间加速控制

#### 2.2 AgentRuntime (多 Agent 运行时)

**任务**:

- [ ] LangChain.js 集成
- [ ] Agent 行为决策引擎
- [ ] 性格参数驱动模型
- [ ] 多 Agent 交互系统

#### 2.3 MemoryManager (记忆管理)

**任务**:

- [ ] 三层记忆架构实现
- [ ] 记忆压缩算法
- [ ] 向量检索优化
- [ ] 记忆重要性评分

#### 2.4 ContentGen (内容生成)

**任务**:

- [ ] LLM 文本生成
- [ ] Prompt 模板库
- [ ] 内容审核机制
- [ ] 生成结果缓存

**交付物**:

- ✅ TimeEngine 虚拟时间推进器
- ✅ AgentRuntime 多 Agent 运行时
- ✅ MemoryManager 三层记忆架构
- ✅ ContentGenService AI 内容生成
- ✅ 3 个 Worker 处理器

**完成报告**: [Phase 2 完成报告](./phase-2-completion-report.md)

---

### Phase 3: 用户端 - 培育箱 (Week 8-10)

**目标**: 完成生命体创建和管理功能

#### 3.1 生命体初始化流程

**任务**:

- [ ] 3 步创建向导
- [ ] 原型选择界面
- [ ] 性格参数调整
- [ ] 目标设定表单
- [ ] 记忆注入功能

#### 3.2 成长面板

**任务**:

- [ ] 属性雷达图
- [ ] 技能树可视化
- [ ] 关系网络图谱
- [ ] 成长时间轴

#### 3.3 干预工具

**任务**:

- [ ] 知识投喂界面
- [ ] 性格修正卡系统
- [ ] 紧急召回功能
- [ ] 干预历史记录

**交付物**:

- ✅ 3步创建向导（原型/性格/记忆）
- ✅ 成长面板（性格雷达图/目标进度/事件时间轴）
- ✅ 干预工具（知识投喂/性格修正/紧急召回）
- ✅ 8个 API 路由
- ✅ 3个 Pinia Store
- ✅ 生命体列表和详情页

**完成报告**: [Phase 3 完成报告](./phase-3-completion-report.md)

---

### Phase 4: 用户端 - 社区观察镜 (Week 11-13) ✅ 已完成

**目标**: 实现虚拟社区可视化和互动

#### 4.1 异步观察系统

**任务**:

- [x] 行为日志时间轴
- [x] 文字 + 插画展示
- [x] 懒加载优化
- [ ] 实时更新推送（WebSocket，待 Phase 6 实现）

#### 4.2 社交图谱

**任务**:

- [x] 关系网络可视化
- [x] 力导向图实现
- [x] 关系类型标注
- [x] 交互式探索

#### 4.3 事件剧场

**任务**:

- [x] 视觉小说风格叙事
- [x] 关键时刻捕捉
- [x] 分享功能
- [x] 回放系统（基础实现）

**交付物**:

- ✅ 社区观察界面（3个标签页：时间轴/社交图谱/事件剧场）
- ✅ 社交图谱可视化（Canvas 力导向图）
- ✅ 事件剧场系统（视觉小说风格）
- ✅ 4个 API 路由（events/entities/network/timeline）
- ✅ CommunityStore Pinia Store

**完成报告**: [Phase 4 完成报告](./phase-4-completion-report.md)

---

### Phase 5: 用户端 - 汇报中心 (Week 14-15)

**目标**: 完成报告生成和分享功能

#### 5.1 日报/周报系统

**任务**:

- [ ] 数据聚合服务
- [ ] 可视化图表
- [ ] 情绪波动分析
- [ ] 自动生成机制

#### 5.2 年度回忆录

**任务**:

- [ ] 时间轴回顾
- [ ] 高光时刻集锦
- [ ] PDF 导出
- [ ] 视频生成 (可选)

#### 5.3 分享功能

**任务**:

- [ ] 社交卡片生成
- [ ] 链接分享
- [ ] 权限控制
- [ ] 分享统计

**交付物**:

- 报告生成系统
- 年度回忆录
- 分享功能

---

### Phase 6: BFF 层和 API (Week 16-17) ✅ 已完成

**目标**: 完善 API 接口和实时通信

#### 6.1 RESTful API

**任务**:

- [x] `/api/entity/*` - 生命体 CRUD
- [x] `/api/community/*` - 社区查询
- [x] `/api/report/*` - 汇报生成
- [x] `/api/intervention/*` - 用户干预
- [x] API 文档生成

#### 6.2 WebSocket 实时推送

**任务**:

- [x] WebSocket 服务器
- [x] 事件订阅系统
- [x] 心跳机制
- [x] 断线重连

#### 6.3 中间件和鉴权

**任务**:

- [x] JWT 认证
- [x] 权限控制
- [x] 请求限流
- [x] 日志记录

**交付物**:

- ✅ 完整 API 接口（20+ 路由）
- ✅ WebSocket 实时通信系统
- ✅ JWT 认证授权系统
- ✅ 请求限流中间件
- ✅ 日志记录中间件
- ✅ API 文档

**完成报告**: [Phase 6 完成报告](./phase-6-completion-report.md)

---

### Phase 7: 管理端 (Week 18-19) ✅ 已完成

**目标**: 构建运营管理后台

#### 7.1 数据监控面板

**任务**:

- [x] 生命体统计
- [x] 系统性能监控
- [x] 用户活跃度分析
- [x] 异常告警

#### 7.2 内容审核

**任务**:

- [x] 审核队列
- [x] 敏感词过滤
- [x] 用户举报处理
- [x] 内容标记系统

#### 7.3 配置管理

**任务**:

- [x] 系统参数配置
- [x] 时间加速比调整
- [x] 事件生成规则
- [x] 功能开关

**交付物**:

- ✅ 管理监控面板（数据统计、图表可视化、性能监控、异常告警）
- ✅ 内容审核系统（审核队列、敏感词管理、举报处理）
- ✅ 配置管理界面（6大配置模块、实时保存）
- ✅ 用户管理页面
- ✅ 生命体管理页面
- ✅ 系统日志页面
- ✅ 7个管理端 API 路由

**完成报告**: [Phase 7 完成报告](./phase-7-completion-report.md)

---

### Phase 8: 优化和部署 (Week 20-22)

**目标**: 性能优化和生产环境部署

#### 8.1 性能优化

**任务**:

- [ ] 数据库查询优化
- [ ] Redis 缓存优化
- [ ] 图片 CDN
- [ ] SSR/SSG 优化
- [ ] 代码分割

#### 8.2 测试覆盖

**任务**:

- [ ] 单元测试 (Vitest)
- [ ] 集成测试
- [ ] E2E 测试 (Playwright)
- [ ] 压力测试

#### 8.3 部署上线

**任务**:

- [ ] Docker 镜像构建
- [ ] Coolify 部署
- [ ] CI/CD 流程
- [ ] 监控和日志
- [ ] 备份策略

**交付物**:

- 性能优化报告
- 测试覆盖报告
- 生产环境部署
- 运维文档

---

## 📊 关键里程碑

| 时间点  | 里程碑       | 交付物                   | 状态      |
| ------- | ------------ | ------------------------ | --------- |
| Week 2  | 基础架构完成 | Monorepo + Docker 环境   | ✅ 已完成 |
| Week 4  | 数据层就绪   | 数据库 Schema + 向量存储 | ✅ 已完成 |
| Week 7  | 核心引擎完成 | 时间推进 + Agent 运行时  | 🔄 进行中 |
| Week 10 | 培育箱 MVP   | 生命体创建和管理         | ✅ 已完成 |
| Week 13 | 社区功能完成 | 观察镜 + 社交图谱        | ✅ 已完成 |
| Week 15 | 汇报系统完成 | 日报周报 + 回忆录        | ✅ 已完成 |
| Week 17 | API 完整     | 全部接口 + WebSocket     | ✅ 已完成 |
| Week 19 | 管理端完成   | 监控 + 审核 + 配置       | ✅ 已完成 |
| Week 22 | 生产就绪     | 完整系统上线             | ⏳ 待开始 |

---

## 🎯 优先级定义

### P0 (必须 - Must Have)

- Phase 0-3: 基础架构 + 数据层 + 服务层 + 培育箱
- Phase 6: API 接口
- 核心功能完整可用

### P1 (重要 - Should Have)

- Phase 4-5: 社区观察镜 + 汇报中心
- Phase 7: 管理端基础功能
- 用户体验优化

### P2 (优化 - Nice to Have)

- Phase 8: 性能优化
- 高级功能和特效
- 多模态内容生成

---

## 📝 开发规范

### Git 工作流

```bash
# 主分支
main        # 生产环境
dev         # 开发环境

# 功能分支
feature/*   # 新功能
bugfix/*    # Bug 修复
hotfix/*    # 紧急修复
```

### 提交规范

```
feat: 新功能
fix: Bug 修复
docs: 文档更新
style: 代码格式
refactor: 重构
test: 测试
chore: 构建/工具
```

### 代码审查

- 所有 PR 需要至少 1 人审查
- 通过所有测试
- 符合 ESLint 规范

---

## 📚 相关文档

- [Phase 0 完成报告](./phase-0-completion-report.md)
- [Phase 1 完成报告](./phase-1-completion-report.md)
- [Phase 2 完成报告](./phase-2-completion-report.md)
- [Phase 3 完成报告](./phase-3-completion-report.md)
- [Phase 4 完成报告](./phase-4-completion-report.md)
- [Phase 5 完成报告](./phase-5-completion-report.md)
- [Phase 6 完成报告](./phase-6-completion-report.md)
- [Phase 7 完成报告](./phase-7-completion-report.md)
- [API 文档](./api-documentation.md)
- [环境配置指南](./environment-setup-guide.md)
- [README.md](../README.md)

---

**文档维护**: 每个 Phase 完成后更新  
**最后更新**: 2026年2月18日  
**当前进度**: Phase 7 已完成，Phase 8 待开始
