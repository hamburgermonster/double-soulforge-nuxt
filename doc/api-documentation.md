# Double Soulforge API 文档

**版本**: v1.0  
**基础 URL**: `/api`  
**认证方式**: JWT Bearer Token

---

## 目录

- [认证 API](#认证-api)
- [生命体 API](#生命体-api)
- [社区 API](#社区-api)
- [干预 API](#干预-api)
- [报告 API](#报告-api)
- [WebSocket API](#websocket-api)
- [错误码](#错误码)

---

## 认证 API

### 注册

**POST** `/api/auth/register`

创建新用户账号。

**请求体**:
```json
{
  "email": "user@example.com",
  "username": "username",
  "password": "password123"
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "user_id",
      "email": "user@example.com",
      "username": "username",
      "role": "user"
    }
  },
  "message": "注册成功"
}
```

---

### 登录

**POST** `/api/auth/login`

用户登录。

**请求体**:
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "user_id",
      "email": "user@example.com",
      "username": "username",
      "role": "user"
    }
  }
}
```

---

### 获取当前用户信息

**GET** `/api/auth/me`

获取当前登录用户的信息。

**请求头**:
```
Authorization: Bearer <token>
```

**响应**:
```json
{
  "success": true,
  "data": {
    "id": "user_id",
    "email": "user@example.com",
    "username": "username",
    "role": "user",
    "createdAt": "2026-02-18T00:00:00.000Z"
  }
}
```

---

### 刷新 Token

**POST** `/api/auth/refresh`

刷新认证令牌。

**请求头**:
```
Authorization: Bearer <token>
```

**响应**:
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### 登出

**POST** `/api/auth/logout`

用户登出。

**响应**:
```json
{
  "success": true,
  "message": "登出成功"
}
```

---

## 生命体 API

### 创建生命体

**POST** `/api/entity/create`

创建新的虚拟生命体。

**请求头**:
```
Authorization: Bearer <token>
```

**请求体**:
```json
{
  "name": "小明",
  "prototype": "explorer",
  "personality": {
    "openness": 80,
    "conscientiousness": 60,
    "extraversion": 70,
    "agreeableness": 75,
    "neuroticism": 40
  },
  "goals": ["探索世界", "结交朋友"],
  "initialMemories": ["我喜欢冒险", "我对新事物充满好奇"]
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "id": "entity_id",
    "name": "小明",
    "prototype": "explorer",
    "status": "active",
    "createdAt": "2026-02-18T00:00:00.000Z"
  }
}
```

**限流**: 5次/分钟

---

### 获取生命体列表

**GET** `/api/entity/list`

获取用户的生命体列表。

**请求头**:
```
Authorization: Bearer <token>
```

**查询参数**:
- `page` (可选): 页码，默认 1
- `limit` (可选): 每页数量，默认 10
- `status` (可选): 状态筛选 (active/paused/archived)

**响应**:
```json
{
  "success": true,
  "data": {
    "entities": [
      {
        "id": "entity_id",
        "name": "小明",
        "prototype": "explorer",
        "status": "active",
        "level": 5,
        "createdAt": "2026-02-18T00:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 1,
      "totalPages": 1
    }
  }
}
```

---

### 获取生命体详情

**GET** `/api/entity/:id`

获取指定生命体的详细信息。

**请求头**:
```
Authorization: Bearer <token>
```

**响应**:
```json
{
  "success": true,
  "data": {
    "id": "entity_id",
    "name": "小明",
    "prototype": "explorer",
    "status": "active",
    "level": 5,
    "personality": {
      "openness": 80,
      "conscientiousness": 60,
      "extraversion": 70,
      "agreeableness": 75,
      "neuroticism": 40
    },
    "goals": ["探索世界", "结交朋友"],
    "stats": {
      "totalEvents": 150,
      "totalRelationships": 8,
      "totalMemories": 320
    },
    "createdAt": "2026-02-18T00:00:00.000Z"
  }
}
```

---

### 更新生命体

**PUT** `/api/entity/:id`

更新生命体信息。

**请求头**:
```
Authorization: Bearer <token>
```

**请求体**:
```json
{
  "name": "小明改名",
  "status": "paused",
  "goals": ["新目标"]
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "id": "entity_id",
    "name": "小明改名",
    "status": "paused"
  }
}
```

---

### 删除生命体

**DELETE** `/api/entity/:id`

删除（软删除）生命体。

**请求头**:
```
Authorization: Bearer <token>
```

**响应**:
```json
{
  "success": true,
  "message": "生命体已删除"
}
```

---

### 获取生命体事件

**GET** `/api/entity/:id/events`

获取生命体的事件历史。

**请求头**:
```
Authorization: Bearer <token>
```

**查询参数**:
- `page` (可选): 页码，默认 1
- `limit` (可选): 每页数量，默认 20
- `type` (可选): 事件类型筛选

**响应**:
```json
{
  "success": true,
  "data": {
    "events": [
      {
        "id": "event_id",
        "type": "social",
        "description": "与小红进行了一次愉快的交谈",
        "virtualTime": "2026-02-18T00:00:00.000Z",
        "importance": 60
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 150,
      "totalPages": 8
    }
  }
}
```

---

### 获取生命体记忆

**GET** `/api/entity/:id/memories`

获取生命体的记忆。

**请求头**:
```
Authorization: Bearer <token>
```

**查询参数**:
- `page` (可选): 页码，默认 1
- `limit` (可选): 每页数量，默认 20
- `layer` (可选): 记忆层级 (working/episodic/semantic)

**响应**:
```json
{
  "success": true,
  "data": {
    "memories": [
      {
        "id": "memory_id",
        "content": "今天遇到了一个有趣的人",
        "layer": "episodic",
        "importance": 70,
        "virtualTime": "2026-02-18T00:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 320,
      "totalPages": 16
    }
  }
}
```

---

### 获取生命体关系

**GET** `/api/entity/:id/relationships`

获取生命体的社交关系。

**请求头**:
```
Authorization: Bearer <token>
```

**响应**:
```json
{
  "success": true,
  "data": {
    "relationships": [
      {
        "id": "relationship_id",
        "targetEntity": {
          "id": "target_id",
          "name": "小红",
          "avatar": "avatar_url"
        },
        "type": "friend",
        "strength": 75,
        "lastInteraction": "2026-02-18T00:00:00.000Z"
      }
    ]
  }
}
```

---

## 社区 API

### 获取社区生命体列表

**GET** `/api/community/entities`

获取虚拟社区中的所有生命体。

**请求头**:
```
Authorization: Bearer <token>
```

**查询参数**:
- `page` (可选): 页码，默认 1
- `limit` (可选): 每页数量，默认 20

**响应**:
```json
{
  "success": true,
  "data": {
    "entities": [
      {
        "id": "entity_id",
        "name": "小明",
        "level": 5,
        "status": "active"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 50,
      "totalPages": 3
    }
  }
}
```

---

### 获取社区事件

**GET** `/api/community/events`

获取虚拟社区的事件流。

**请求头**:
```
Authorization: Bearer <token>
```

**查询参数**:
- `page` (可选): 页码，默认 1
- `limit` (可选): 每页数量，默认 20
- `type` (可选): 事件类型筛选

**响应**:
```json
{
  "success": true,
  "data": {
    "events": [
      {
        "id": "event_id",
        "type": "social",
        "description": "小明和小红进行了交谈",
        "participants": ["entity_id_1", "entity_id_2"],
        "virtualTime": "2026-02-18T00:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 1000,
      "totalPages": 50
    }
  }
}
```

---

### 获取社交网络

**GET** `/api/community/network`

获取社区的社交网络图谱数据。

**请求头**:
```
Authorization: Bearer <token>
```

**响应**:
```json
{
  "success": true,
  "data": {
    "nodes": [
      {
        "id": "entity_id",
        "name": "小明",
        "level": 5
      }
    ],
    "edges": [
      {
        "source": "entity_id_1",
        "target": "entity_id_2",
        "type": "friend",
        "strength": 75
      }
    ]
  }
}
```

---

### 获取时间轴

**GET** `/api/community/timeline`

获取社区的时间轴数据。

**请求头**:
```
Authorization: Bearer <token>
```

**查询参数**:
- `startDate` (可选): 开始日期
- `endDate` (可选): 结束日期
- `entityId` (可选): 筛选特定生命体

**响应**:
```json
{
  "success": true,
  "data": {
    "timeline": [
      {
        "date": "2026-02-18",
        "events": [
          {
            "id": "event_id",
            "type": "social",
            "description": "小明和小红进行了交谈",
            "virtualTime": "2026-02-18T10:30:00.000Z"
          }
        ]
      }
    ]
  }
}
```

---

## 干预 API

### 创建干预

**POST** `/api/intervention/create`

对生命体进行干预操作。

**请求头**:
```
Authorization: Bearer <token>
```

**请求体**:
```json
{
  "userId": "user_id",
  "entityId": "entity_id",
  "type": "knowledge",
  "content": "学习编程是一项有用的技能",
  "cost": 10
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "id": "intervention_id",
    "type": "knowledge",
    "content": "学习编程是一项有用的技能",
    "timestamp": "2026-02-18T00:00:00.000Z"
  },
  "message": "干预成功"
}
```

**限流**: 10次/分钟  
**每日限制**: 3次（可配置）

---

### 获取干预列表

**GET** `/api/intervention/list`

获取干预记录列表。

**请求头**:
```
Authorization: Bearer <token>
```

**查询参数**:
- `userId` (可选): 用户 ID
- `entityId` (可选): 生命体 ID
- `page` (可选): 页码，默认 1
- `limit` (可选): 每页数量，默认 20

**响应**:
```json
{
  "success": true,
  "data": {
    "interventions": [
      {
        "id": "intervention_id",
        "type": "knowledge",
        "content": "学习编程是一项有用的技能",
        "entity": {
          "id": "entity_id",
          "name": "小明",
          "avatar": "avatar_url"
        },
        "timestamp": "2026-02-18T00:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 15,
      "totalPages": 1
    }
  }
}
```

---

### 删除干预记录

**DELETE** `/api/intervention/:id`

删除干预记录。

**请求头**:
```
Authorization: Bearer <token>
```

**响应**:
```json
{
  "success": true,
  "message": "干预记录已删除"
}
```

---

## 报告 API

### 获取日报

**GET** `/api/report/daily`

获取生命体的日报。

**请求头**:
```
Authorization: Bearer <token>
```

**查询参数**:
- `entityId` (必需): 生命体 ID
- `date` (可选): 日期，默认今天

**响应**:
```json
{
  "success": true,
  "data": {
    "entityId": "entity_id",
    "date": "2026-02-18",
    "summary": "今天小明参与了5个事件...",
    "stats": {
      "totalEvents": 5,
      "socialInteractions": 3,
      "learningActivities": 2
    },
    "highlights": [
      {
        "type": "social",
        "description": "与小红建立了友谊"
      }
    ]
  }
}
```

**限流**: 20次/分钟

---

### 获取周报

**GET** `/api/report/weekly`

获取生命体的周报。

**请求头**:
```
Authorization: Bearer <token>
```

**查询参数**:
- `entityId` (必需): 生命体 ID
- `week` (可选): 周数，默认本周

**响应**:
```json
{
  "success": true,
  "data": {
    "entityId": "entity_id",
    "week": "2026-W07",
    "summary": "本周小明成长显著...",
    "stats": {
      "totalEvents": 35,
      "newRelationships": 2,
      "levelUp": true
    },
    "weeklyTrend": {
      "mood": [70, 75, 80, 78, 82, 85, 88],
      "activity": [10, 12, 8, 15, 11, 13, 14]
    }
  }
}
```

**限流**: 20次/分钟

---

### 获取年度报告

**GET** `/api/report/annual`

获取生命体的年度回忆录。

**请求头**:
```
Authorization: Bearer <token>
```

**查询参数**:
- `entityId` (必需): 生命体 ID
- `year` (可选): 年份，默认今年

**响应**:
```json
{
  "success": true,
  "data": {
    "entityId": "entity_id",
    "year": 2026,
    "summary": "这一年小明经历了许多...",
    "stats": {
      "totalEvents": 1825,
      "totalRelationships": 15,
      "levelGrowth": 10
    },
    "highlights": [
      {
        "month": 2,
        "description": "结识了最好的朋友小红",
        "importance": 95
      }
    ],
    "timeline": []
  }
}
```

**限流**: 20次/分钟

---

### 创建分享

**POST** `/api/report/share`

创建报告分享链接。

**请求头**:
```
Authorization: Bearer <token>
```

**请求体**:
```json
{
  "entityId": "entity_id",
  "reportType": "weekly",
  "reportData": {},
  "expiresIn": 7
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "id": "share_id",
    "shareUrl": "https://example.com/share/share_id",
    "expiresAt": "2026-02-25T00:00:00.000Z"
  }
}
```

---

### 获取分享内容

**GET** `/api/report/share/:id`

获取分享的报告内容（无需认证）。

**响应**:
```json
{
  "success": true,
  "data": {
    "reportType": "weekly",
    "reportData": {},
    "entityName": "小明",
    "createdAt": "2026-02-18T00:00:00.000Z"
  }
}
```

---

## WebSocket API

### 连接

**WebSocket** `/ws`

建立 WebSocket 连接以接收实时更新。

**连接 URL**:
```
ws://localhost:3000/ws?token=<jwt_token>
```

或者使用查询参数传递用户 ID（开发环境）:
```
ws://localhost:3000/ws?userId=<user_id>
```

---

### 客户端消息

#### 心跳

```json
{
  "type": "ping"
}
```

**响应**:
```json
{
  "type": "pong",
  "data": {
    "timestamp": "2026-02-18T00:00:00.000Z"
  },
  "timestamp": "2026-02-18T00:00:00.000Z"
}
```

---

#### 订阅生命体事件

```json
{
  "type": "subscribe",
  "entityId": "entity_id"
}
```

**响应**:
```json
{
  "type": "subscribed",
  "data": {
    "entityId": "entity_id"
  },
  "timestamp": "2026-02-18T00:00:00.000Z"
}
```

---

#### 取消订阅

```json
{
  "type": "unsubscribe",
  "entityId": "entity_id"
}
```

**响应**:
```json
{
  "type": "unsubscribed",
  "data": {
    "entityId": "entity_id"
  },
  "timestamp": "2026-02-18T00:00:00.000Z"
}
```

---

### 服务器推送事件

#### 生命体更新

```json
{
  "type": "entity:update",
  "data": {
    "id": "entity_id",
    "name": "小明",
    "level": 6
  },
  "timestamp": "2026-02-18T00:00:00.000Z",
  "entityId": "entity_id"
}
```

---

#### 生命体进化

```json
{
  "type": "entity:evolution",
  "data": {
    "entityId": "entity_id",
    "oldLevel": 5,
    "newLevel": 6,
    "newSkills": ["编程"]
  },
  "timestamp": "2026-02-18T00:00:00.000Z",
  "entityId": "entity_id"
}
```

---

#### 事件创建

```json
{
  "type": "event:created",
  "data": {
    "id": "event_id",
    "type": "social",
    "description": "与小红进行了交谈"
  },
  "timestamp": "2026-02-18T00:00:00.000Z",
  "entityId": "entity_id"
}
```

---

#### 关系变化

```json
{
  "type": "relationship:changed",
  "data": {
    "entityId": "entity_id",
    "targetEntityId": "target_id",
    "type": "friend",
    "strength": 80
  },
  "timestamp": "2026-02-18T00:00:00.000Z",
  "entityId": "entity_id"
}
```

---

#### 记忆创建

```json
{
  "type": "memory:created",
  "data": {
    "id": "memory_id",
    "content": "今天学到了新知识",
    "importance": 70
  },
  "timestamp": "2026-02-18T00:00:00.000Z",
  "entityId": "entity_id"
}
```

---

#### 干预应用

```json
{
  "type": "intervention:applied",
  "data": {
    "interventionId": "intervention_id",
    "type": "knowledge",
    "result": "成功"
  },
  "timestamp": "2026-02-18T00:00:00.000Z",
  "entityId": "entity_id",
  "userId": "user_id"
}
```

---

#### 系统通知

```json
{
  "type": "system:notification",
  "data": {
    "message": "您的生命体小明升级了！",
    "level": "info"
  },
  "timestamp": "2026-02-18T00:00:00.000Z",
  "userId": "user_id"
}
```

---

## 错误码

### HTTP 状态码

| 状态码 | 说明                 |
| ------ | -------------------- |
| 200    | 请求成功             |
| 201    | 创建成功             |
| 400    | 请求参数错误         |
| 401    | 未认证或认证失败     |
| 403    | 无权限访问           |
| 404    | 资源不存在           |
| 409    | 资源冲突（如重复注册）|
| 429    | 请求过于频繁         |
| 500    | 服务器内部错误       |

---

### 错误响应格式

```json
{
  "statusCode": 400,
  "message": "输入数据验证失败",
  "data": [
    {
      "field": "email",
      "message": "邮箱格式不正确"
    }
  ]
}
```

---

## 限流规则

| 路由                      | 限制          |
| ------------------------- | ------------- |
| 默认                      | 60次/分钟     |
| `/api/entity/create`      | 5次/分钟      |
| `/api/intervention/create`| 10次/分钟     |
| `/api/report/*`           | 20次/分钟     |

限流响应头:
- `X-RateLimit-Limit`: 限制次数
- `X-RateLimit-Remaining`: 剩余次数
- `X-RateLimit-Reset`: 重置时间

---

## 认证说明

### JWT Token

所有需要认证的 API 都需要在请求头中携带 JWT Token:

```
Authorization: Bearer <token>
```

或者在 Cookie 中携带:

```
Cookie: token=<token>
```

### Token 有效期

- 默认有效期: 7天
- 可通过 `/api/auth/refresh` 刷新 Token

---

## 开发环境

### 基础 URL

```
http://localhost:3000/api
```

### WebSocket URL

```
ws://localhost:3000/ws
```

---

## 生产环境

### 基础 URL

```
https://your-domain.com/api
```

### WebSocket URL

```
wss://your-domain.com/ws
```

---

**文档更新日期**: 2026年2月18日

