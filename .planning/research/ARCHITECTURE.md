# Architecture Research

**Domain:** WeChat Mini Program + LLM Backend (考公选岗 AI 工具)
**Researched:** 2026-05-28
**Confidence:** MEDIUM

## Standard Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           WeChat Mini Program (前端)                         │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │
│  │  用户输入页面  │  │  岗位列表页面  │  │  AI 分析页面  │  │  个人中心页面  │    │
│  │  (条件收集)   │  │  (匹配结果)   │  │  (流式展示)   │  │  (历史/付费)  │    │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘    │
│         │                 │                 │                 │             │
│  ┌──────┴─────────────────┴─────────────────┴─────────────────┴───────┐     │
│  │                      状态管理 (小程序全局状态)                        │     │
│  └───────────────────────────────┬───────────────────────────────────┘     │
├──────────────────────────────────┼─────────────────────────────────────────┤
│                           网络层 (wx.request / enableChunked)                │
├──────────────────────────────────┼─────────────────────────────────────────┤
│                           后端服务层                                         │
│  ┌───────────────────────────────┴───────────────────────────────────┐     │
│  │                        API Gateway / BFF                           │     │
│  │              (认证、限流、请求路由、响应格式化)                        │     │
│  └─────────┬─────────────────┬─────────────────┬─────────────────────┘     │
│            │                 │                 │                            │
│  ┌─────────┴───────┐ ┌──────┴────────┐ ┌──────┴────────┐                  │
│  │  岗位匹配服务    │ │  LLM 分析服务  │ │  用户管理服务  │                  │
│  │  (条件过滤/排序) │ │  (Prompt/流式) │ │  (认证/付费)  │                  │
│  └─────────┬───────┘ └──────┬────────┘ └──────┬────────┘                  │
│            │                 │                 │                            │
├────────────┼─────────────────┼─────────────────┼────────────────────────────┤
│                           数据层                                            │
│  ┌─────────┴───────┐ ┌──────┴────────┐ ┌──────┴────────┐                  │
│  │  MySQL/PostgreSQL│ │   Redis 缓存  │ │  云数据库      │                  │
│  │  (岗位表数据)    │ │  (LLM/匹配缓存)│ │  (用户数据)    │                  │
│  └─────────────────┘ └───────────────┘ └───────────────┘                  │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                    外部服务                                          │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐              │   │
│  │  │  LLM API     │  │  微信支付     │  │  模板消息     │              │   │
│  │  │ (DeepSeek等) │  │  (付费解锁)   │  │  (通知推送)   │              │   │
│  │  └──────────────┘  └──────────────┘  └──────────────┘              │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| **用户输入页面** | 收集用户条件（学历、专业、年龄、地区） | 小程序 Page + Form 组件 |
| **岗位列表页面** | 展示匹配结果，支持筛选排序 | 小程序 Page + 虚拟列表 |
| **AI 分析页面** | 流式展示 LLM 推荐分析 | 小程序 Page + Markdown 渲染 |
| **状态管理** | 管理全局状态（用户信息、匹配结果） | getApp().globalData 或 mobx-miniprogram |
| **API Gateway** | 统一入口，认证限流，路由分发 | 云函数 / Express / Koa |
| **岗位匹配服务** | 条件过滤、专业匹配、排序评分 | Node.js / Python 服务 |
| **LLM 分析服务** | Prompt 构建、流式调用、结果缓存 | Node.js + LLM SDK |
| **用户管理服务** | 微信登录、付费状态、使用记录 | 云函数 / Express |
| **MySQL/PostgreSQL** | 存储岗位表、历年数据 | 关系型数据库 |
| **Redis** | 缓存 LLM 响应、匹配结果、会话状态 | Redis / 云缓存 |
| **云数据库** | 存储用户信息、使用记录 | 微信云开发 MongoDB |

## Recommended Project Structure

```
kaogong/
├── miniprogram/                    # 小程序前端
│   ├── pages/                      # 页面目录
│   │   ├── index/                  # 首页（用户输入）
│   │   │   ├── index.wxml
│   │   │   ├── index.wxss
│   │   │   ├── index.js
│   │   │   └── index.json
│   │   ├── result/                 # 岗位匹配结果页
│   │   ├── analysis/               # AI 分析详情页
│   │   └── profile/                # 个人中心
│   ├── components/                 # 公共组件
│   │   ├── position-card/          # 岗位卡片组件
│   │   ├── streaming-text/         # 流式文本渲染组件
│   │   ├── condition-form/         # 条件输入表单组件
│   │   └── filter-bar/             # 筛选排序栏
│   ├── services/                   # API 调用封装
│   │   ├── api.js                  # 统一请求封装
│   │   ├── position.js             # 岗位相关 API
│   │   ├── analysis.js             # AI 分析 API
│   │   └── user.js                 # 用户相关 API
│   ├── utils/                      # 工具函数
│   │   ├── stream.js               # 流式数据处理
│   │   ├── cache.js                # 本地缓存管理
│   │   └── format.js               # 数据格式化
│   ├── store/                      # 状态管理
│   │   └── index.js                # 全局状态
│   ├── app.js
│   ├── app.json
│   └── app.wxss
│
├── server/                         # 后端服务
│   ├── src/
│   │   ├── controllers/            # 路由处理器
│   │   │   ├── position.controller.js
│   │   │   ├── analysis.controller.js
│   │   │   └── user.controller.js
│   │   ├── services/               # 业务逻辑层
│   │   │   ├── position.service.js     # 岗位匹配逻辑
│   │   │   ├── llm.service.js          # LLM 调用封装
│   │   │   ├── cache.service.js        # 缓存策略
│   │   │   └── user.service.js         # 用户业务
│   │   ├── models/                 # 数据模型
│   │   │   ├── position.model.js
│   │   │   ├── user.model.js
│   │   │   └── match-result.model.js
│   │   ├── utils/                  # 工具函数
│   │   │   ├── wechat.js           # 微信 API 封装
│   │   │   ├── llm-client.js       # LLM 客户端
│   │   │   └── excel-parser.js     # Excel 解析工具
│   │   ├── config/                 # 配置文件
│   │   │   ├── database.js
│   │   │   ├── redis.js
│   │   │   └── llm.js
│   │   └── app.js                  # Express/Koa 入口
│   ├── data/                       # 数据文件
│   │   └── positions/              # 历年岗位表 Excel
│   ├── scripts/                    # 脚本工具
│   │   └── import-positions.js     # 导入岗位数据
│   └── package.json
│
├── cloud/                          # 微信云开发（可选方案）
│   └── functions/
│       ├── login/
│       ├── matchPositions/
│       └── streamAnalysis/
│
└── .planning/                      # 项目规划文档
```

### Structure Rationale

- **miniprogram/:** 前端代码独立目录，遵循微信小程序标准结构
- **components/:** 可复用组件，特别是流式文本渲染和岗位卡片
- **services/:** API 调用统一封装，便于切换后端实现
- **server/:** 后端服务独立目录，便于本地开发和部署
- **cloud/:** 微信云开发方案，可作为快速启动的替代方案

## Architectural Patterns

### Pattern 1: 流式响应代理 (Streaming Response Proxy)

**What:** 小程序端通过 enableChunked 接收后端转发的 LLM 流式响应，实现打字机效果

**When to use:** 所有 LLM 分析场景，提升用户感知响应速度

**Trade-offs:**
- 优点：用户体验好，首字响应快
- 缺点：需要处理 ArrayBuffer 转码、SSE 解析、断线重连

**Example (小程序端):**
```javascript
// services/analysis.js
export function streamAnalysis(params, onChunk, onDone, onError) {
  const requestTask = wx.request({
    url: `${BASE_URL}/api/analysis/stream`,
    method: 'POST',
    enableChunked: true,
    header: { 'Content-Type': 'application/json' },
    data: params,
    success(res) {
      onDone && onDone(res.data);
    },
    fail(err) {
      onError && onError(err);
    }
  });

  requestTask.onChunkReceived(function(res) {
    const text = arrayBufferToString(res.data);
    const chunks = parseSSEChunks(text);
    chunks.forEach(chunk => {
      if (chunk === '[DONE]') return;
      try {
        const parsed = JSON.parse(chunk);
        const content = parsed.choices?.[0]?.delta?.content || '';
        onChunk && onChunk(content);
      } catch (e) {
        // 忽略解析错误
      }
    });
  });

  return requestTask; // 用于取消请求
}

function arrayBufferToString(buffer) {
  const bytes = new Uint8Array(buffer);
  let result = '';
  for (let i = 0; i < bytes.length; i++) {
    result += String.fromCharCode(bytes[i]);
  }
  return decodeURIComponent(escape(result));
}

function parseSSEChunks(text) {
  return text.split('\n')
    .filter(line => line.startsWith('data: '))
    .map(line => line.slice(6));
}
```

**Example (后端转发):**
```javascript
// server/src/controllers/analysis.controller.js
const { OpenAI } = require('openai');

async function streamAnalysis(req, res) {
  const { userCondition, matchedPositions } = req.body;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const client = new OpenAI({
    baseURL: process.env.LLM_BASE_URL,
    apiKey: process.env.LLM_API_KEY
  });

  const stream = await client.chat.completions.create({
    model: 'deepseek-chat',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: buildUserPrompt(userCondition, matchedPositions) }
    ],
    stream: true
  });

  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content || '';
    if (content) {
      res.write(`data: ${JSON.stringify(chunk)}\n\n`);
    }
  }

  res.write('data: [DONE]\n\n');
  res.end();
}
```

### Pattern 2: 分层岗位匹配 (Layered Position Matching)

**What:** 将岗位匹配分为硬性条件过滤和软性条件评分两层，先过滤再排序

**When to use:** 所有岗位查询场景

**Trade-offs:**
- 优点：逻辑清晰，性能好（减少后续处理量）
- 缺点：需要维护条件规则

**Example:**
```javascript
// server/src/services/position.service.js
async function matchPositions(userCondition, filters = {}) {
  const { education, major, age, politicalStatus, workYears, preferredLocations } = userCondition;

  // 第一层：硬性条件过滤（SQL WHERE）
  let query = Position.where('year', filters.year || new Date().getFullYear());

  if (education) {
    query = query.where('education_required', '<=', educationLevel(education));
  }
  if (politicalStatus) {
    query = query.where('political_status', politicalStatus);
  }
  // ... 其他硬性条件

  const candidates = await query.fetch();

  // 第二层：软性条件评分（内存计算）
  const scored = candidates.map(pos => {
    let score = 0;

    // 专业匹配度（0-40分）
    const majorMatch = calculateMajorMatch(major, pos.major_required);
    score += majorMatch * 40;

    // 地区偏好（0-30分）
    if (preferredLocations?.includes(pos.location)) {
      score += 30;
    }

    // 竞争比（0-20分，越低越好）
    const competitionScore = Math.max(0, 20 - (pos.competition_ratio / 10));
    score += competitionScore;

    // 招录人数（0-10分，越多越好）
    score += Math.min(10, pos.recruit_count * 2);

    return { ...pos.toJSON(), matchScore: score, majorMatch };
  });

  // 按匹配分数排序
  return scored.sort((a, b) => b.matchScore - a.matchScore);
}

function calculateMajorMatch(userMajor, requiredMajors) {
  // 1. 精确匹配
  if (requiredMajors.includes(userMajor)) return 1;

  // 2. 大类匹配（如"计算机类"包含"计算机科学与技术"）
  const majorCategory = getMajorCategory(userMajor);
  if (requiredMajors.includes(majorCategory)) return 0.8;

  // 3. 模糊匹配
  if (requiredMajors.some(r => r.includes(userMajor) || userMajor.includes(r))) return 0.6;

  // 4. 不限专业
  if (requiredMajors === '不限') return 1;

  return 0;
}
```

### Pattern 3: LLM 响应缓存 (LLM Response Caching)

**What:** 对 LLM 分析结果进行缓存，相同条件组合直接返回缓存结果

**When to use:** 所有 LLM 分析接口

**Trade-offs:**
- 优点：降低成本、提升响应速度
- 缺点：缓存失效策略需要设计

**Example:**
```javascript
// server/src/services/cache.service.js
const crypto = require('crypto');
const redis = require('./redis');

function generateCacheKey(prefix, params) {
  const hash = crypto
    .createHash('sha256')
    .update(JSON.stringify(params))
    .digest('hex')
    .substring(0, 16);
  return `${prefix}:${hash}`;
}

async function getCachedAnalysis(userCondition, positionId) {
  const key = generateCacheKey('analysis', { userCondition, positionId });
  const cached = await redis.get(key);
  return cached ? JSON.parse(cached) : null;
}

async function setCachedAnalysis(userCondition, positionId, result, ttl = 3600) {
  const key = generateCacheKey('analysis', { userCondition, positionId });
  await redis.setex(key, ttl, JSON.stringify(result));
}

// 缓存策略
const CACHE_STRATEGIES = {
  // 匹配结果缓存（较长 TTL，岗位数据变化频率低）
  matchResult: { prefix: 'match', ttl: 7200 },  // 2小时

  // LLM 分析缓存（中等 TTL）
  llmAnalysis: { prefix: 'llm', ttl: 3600 },    // 1小时

  // 岗位详情缓存（长 TTL）
  positionDetail: { prefix: 'pos', ttl: 86400 }  // 24小时
};
```

### Pattern 4: 专业目录映射树 (Major Category Mapping Tree)

**What:** 构建教育部专业目录的树形结构，支持从具体专业到大类的映射

**When to use:** 专业匹配逻辑

**Trade-offs:**
- 优点：匹配准确，覆盖"大类包含"场景
- 缺点：需要维护专业目录数据

**Example:**
```javascript
// server/src/utils/major-tree.js
const majorTree = {
  '工学': {
    '计算机类': ['计算机科学与技术', '软件工程', '网络工程', '信息安全', '物联网工程'],
    '电子信息类': ['电子信息工程', '通信工程', '微电子科学与工程'],
    // ...
  },
  '管理学': {
    '工商管理类': ['工商管理', '市场营销', '会计学', '财务管理'],
    // ...
  }
};

function getMajorCategory(majorName) {
  for (const [category, subCategories] of Object.entries(majorTree)) {
    for (const [subCategory, majors] of Object.entries(subCategories)) {
      if (majors.includes(majorName)) {
        return { category, subCategory };
      }
    }
  }
  return null;
}

function canMatchMajor(userMajor, requiredText) {
  // requiredText 示例："计算机类" 或 "计算机科学与技术、软件工程"
  const required = requiredText.split('、').map(s => s.trim());

  // 1. 不限
  if (required.includes('不限')) return true;

  // 2. 精确匹配
  if (required.includes(userMajor)) return true;

  // 3. 大类匹配
  const userCategory = getMajorCategory(userMajor);
  if (userCategory && required.includes(userCategory.subCategory)) return true;
  if (userCategory && required.includes(userCategory.category)) return true;

  return false;
}
```

## Data Flow

### Request Flow: 岗位匹配

```
用户输入条件
    ↓
小程序前端 (condition-form 组件)
    ↓ wx.request
API Gateway (认证/限流)
    ↓
岗位匹配服务
    ↓ 查询
MySQL (岗位表 WHERE 条件过滤)
    ↓ 返回候选岗位
内存评分排序
    ↓ 检查缓存
Redis (缓存命中? → 直接返回)
    ↓ 缓存未命中
构建 Prompt + 候选岗位
    ↓ 调用
LLM API (流式响应)
    ↓ 流式转发
小程序前端 (streaming-text 组件逐字渲染)
    ↓ 写入缓存
Redis (缓存结果)
```

### Request Flow: LLM 流式分析

```
用户点击"AI 分析"按钮
    ↓
小程序前端
    ↓ wx.request (enableChunked: true)
后端 API
    ↓ 校验付费状态
用户服务 (检查是否付费)
    ↓ 已付费
构建 Prompt (用户条件 + 岗位信息)
    ↓ 流式调用
LLM API (SSE 流)
    ↓ 逐 chunk 转发
小程序前端
    ↓ onChunkReceived
ArrayBuffer → String → SSE 解析
    ↓ 逐字更新
streaming-text 组件渲染
```

### State Management

```
┌─────────────────────────────────────────────────────────────┐
│                    小程序全局状态                              │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  globalData: {                                         │  │
│  │    userInfo: null,         // 微信用户信息               │  │
│  │    userCondition: {},      // 用户输入的条件              │  │
│  │    matchedPositions: [],   // 匹配结果列表               │  │
│  │    currentAnalysis: '',    // 当前 AI 分析内容           │  │
│  │    isPremium: false        // 是否付费用户               │  │
│  │  }                                                     │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                             │
│  页面间数据传递:                                              │
│  - 页面栈传参 (options)                                      │
│  - eventChannel (复杂数据)                                   │
│  - 本地缓存 (wx.setStorageSync)                              │
└─────────────────────────────────────────────────────────────┘
```

### Key Data Flows

1. **条件输入 → 岗位匹配 → 结果展示**
   - 用户在 index 页输入条件 → 调用匹配 API → 跳转 result 页展示结果

2. **岗位选择 → AI 分析 → 流式展示**
   - 用户点击岗位卡片 → 调用分析 API → 跳转 analysis 页流式展示

3. **微信登录 → 付费校验 → 功能解锁**
   - 用户打开小程序 → 自动登录 → 检查付费状态 → 解锁深度分析

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| 0-1k 用户 | 单体架构，云函数足够，SQLite 或云数据库 |
| 1k-10k 用户 | 独立后端服务，MySQL + Redis，考虑 CDN |
| 10k-100k 用户 | 读写分离，缓存策略优化，LLM 调用限流 |
| 100k+ 用户 | 微服务拆分，队列化 LLM 请求，多区域部署 |

### Scaling Priorities

1. **第一瓶颈：LLM API 调用成本和速度**
   - 解决：缓存策略、Prompt 优化、模型选择（便宜快速的模型做初筛）

2. **第二瓶颈：数据库查询性能**
   - 解决：索引优化、读写分离、热点数据缓存

3. **第三瓶颈：小程序包体大小**
   - 解决：分包加载、图片 CDN、按需引入组件

## Anti-Patterns

### Anti-Pattern 1: 小程序直接调用 LLM API

**What people do:** 在小程序前端直接调用 DeepSeek/OpenAI API

**Why it's wrong:**
- API Key 暴露在前端，安全风险
- 无法做限流、计费、缓存
- 无法处理长文本（小程序请求超时限制）

**Do this instead:** 后端代理所有 LLM 调用，前端只调用自己的 API

### Anti-Pattern 2: 一次性返回所有匹配结果

**What people do:** 匹配到 500 个岗位，全部返回前端

**Why it's wrong:**
- 网络传输慢
- 前端渲染卡顿
- 内存占用高

**Do this instead:** 分页返回（每页 20 条），支持滚动加载

### Anti-Pattern 3: 不缓存 LLM 响应

**What people do:** 每次用户请求都调用 LLM API

**Why it's wrong:**
- 成本高（相同问题重复计费）
- 响应慢
- 浪费资源

**Do this instead:** 基于参数哈希缓存，设置合理 TTL

### Anti-Pattern 4: 前端存储敏感数据

**What people do:** 将用户付费状态、使用次数存在本地 storage

**Why it's wrong:**
- 用户可篡改
- 多设备不同步
- 安全风险

**Do this instead:** 付费状态、使用次数等敏感数据必须后端校验

### Anti-Pattern 5: 硬编码 Prompt 模板

**What people do:** 在代码中直接写 Prompt 字符串

**Why it's wrong:**
- 难以维护和迭代
- 无法 A/B 测试
- 不同场景无法复用

**Do this instead:** Prompt 模板化，存储在配置或数据库中，支持动态调整

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| **DeepSeek API** | HTTP SSE 流式调用 | OpenAI 兼容格式，性价比高 |
| **微信登录** | wx.login + code2session | 需要后端换取 openid |
| **微信支付** | 小程序支付 API | 需要商户号，回调通知验签 |
| **微信模板消息** | 订阅消息 API | 用户需主动授权 |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| 小程序 ↔ API Gateway | HTTP/HTTPS | 统一认证，限流 |
| API Gateway ↔ 岗位服务 | 函数调用 / HTTP | 同进程或微服务 |
| API Gateway ↔ LLM 服务 | HTTP SSE | 流式转发 |
| LLM 服务 ↔ Redis | 直连 | 缓存读写 |
| 岗位服务 ↔ MySQL | 直连 / ORM | 数据查询 |

## Build Order Implications

基于架构依赖关系，建议的构建顺序：

```
阶段 1: 基础框架
├── 小程序项目初始化
├── 后端服务框架搭建
└── 数据库初始化

阶段 2: 数据层
├── Excel 解析脚本
├── 岗位表导入
└── 专业目录映射表

阶段 3: 核心匹配
├── 岗位匹配服务
├── 前端条件输入页面
└── 结果列表页面

阶段 4: AI 分析
├── LLM 服务封装
├── 流式响应转发
├── 前端流式渲染组件
└── 缓存策略

阶段 5: 商业化
├── 微信登录
├── 付费校验
└── 微信支付
```

## Sources

- 微信小程序官方文档: https://developers.weixin.qq.com/miniprogram/dev/
- 微信小程序 wx.request 文档: https://developers.weixin.qq.com/miniprogram/dev/api/network/request/wx.request.html
- 微信云开发文档: https://developers.weixin.qq.com/miniprogram/dev/wxcloud/basis/getting-started.html
- DeepSeek API 文档: https://platform.deepseek.com/api-docs
- OpenAI SSE 格式规范: https://platform.openai.com/docs/api-reference/streaming

---
*Architecture research for: WeChat Mini Program + LLM Backend (考公选岗 AI 工具)*
*Researched: 2026-05-28*
