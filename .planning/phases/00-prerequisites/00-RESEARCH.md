# Phase 0: Prerequisites - Research

**Researched:** 2026-05-28
**Domain:** 合规资质、法律文本、技术栈验证
**Confidence:** MEDIUM

## Summary

Phase 0 是项目启动前的阻塞项清理阶段，包含三大类工作：合规资质申请（企业主体注册、算法备案）、法律文本准备（用户协议、隐私政策、免责声明）、技术可行性验证（Taro + Hono + PostgreSQL + DeepSeek API 流式调用）。

合规资质申请周期较长（1-3 个月），建议与技术验证并行推进。技术验证部分可以快速完成（1-2 天），主要风险点在于微信小程序中 DeepSeek API 流式调用的 enableChunked 兼容性需要实测验证。

**主要建议：** 合规申请与技术验证并行推进；技术验证优先跑通 Taro + Hono hello world，再验证 DeepSeek 流式调用。

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| 微信小程序注册 | 运营/合规 | — | 需要企业主体资质，非技术问题 |
| 算法备案 | 运营/合规 | — | 需要网信办审批，非技术问题 |
| 法律文本 | 运营/合规 | — | 需要法律审核，可参考模板 |
| Taro 4 项目初始化 | 前端/客户端 | — | 小程序框架搭建 |
| Hono 后端 API | API/Backend | — | HTTP 服务搭建 |
| PostgreSQL + Drizzle | Database/Storage | — | 数据库连接验证 |
| DeepSeek 流式调用 | API/Backend | Browser/Client | 后端代理 SSE，小程序端解析 |

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @tarojs/cli | 4.2.0 | Taro 脚手架 | 项目初始化和构建 |
| @tarojs/taro | 4.2.0 | Taro 核心运行时 | 小程序跨端框架 |
| @tarojs/components | 4.2.0 | Taro UI 组件 | 跨端组件库 |
| hono | 4.12.23 | HTTP 框架 | 极轻量、原生 TS、serverless 友好 |
| @hono/node-server | 2.0.4 | Node.js 适配器 | Hono 在 Node.js 环境运行 |
| drizzle-orm | 0.45.2 | TypeScript ORM | 类型安全、轻量、无 binary 依赖 |
| drizzle-kit | 0.31.10 | Drizzle CLI | schema 迁移和管理 |
| openai | 6.39.0 | LLM API 客户端 | DeepSeek 兼容 OpenAI 接口 |
| pg | 8.21.0 | PostgreSQL 驱动 | Node.js 连接 PostgreSQL |
| zod | 4.4.3 | 数据验证 | 输入验证和 schema 校验 |
| nanoid | 5.1.11 | ID 生成 | 短唯一 ID |
| dayjs | 1.11.21 | 日期处理 | 日期格式化和计算 |
| jsonwebtoken | 9.0.3 | JWT 认证 | 用户登录态管理 |
| exceljs | 4.4.0 | Excel 解析 | 岗位表数据解析 |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @types/pg | 8.20.0 | pg 类型定义 | TypeScript 类型支持 |
| dotenv | 17.4.2 | 环境变量 | 本地开发配置 |
| cors | 2.8.6 | 跨域中间件 | Hono CORS 配置（Hono 内置，备用） |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Hono + @hono/node-server | Express | Express 生态更全但代码风格老旧，Hono 更现代 |
| Drizzle ORM + pg | Prisma | Prisma 有 binary engine，serverless 部署包体大 |
| openai SDK | 直接 fetch | openai SDK 封装了重试、流式等逻辑，减少手写代码 |

**Installation:**
```bash
# Taro CLI（全局）
npm install -g @tarojs/cli

# 后端核心
pnpm add hono @hono/node-server drizzle-orm pg openai zod nanoid dayjs jsonwebtoken cors dotenv

# 后端开发依赖
pnpm add -D drizzle-kit @types/pg tsx typescript

# Taro 项目（taro init 自动安装）
taro init kaogong-app
```

**Version verification:** 以上版本号已通过 npm registry 验证（2026-05-28）。[VERIFIED: npm registry]

## Architecture Patterns

### System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    微信小程序客户端                           │
│  ┌──────────┐  ┌──────────┐  ┌──────────────────────────┐  │
│  │ 页面组件  │  │ Taro UI  │  │  Taro.request (SSE解析)  │  │
│  └──────────┘  └──────────┘  └──────────────────────────┘  │
└─────────────────────────┬───────────────────────────────────┘
                          │ HTTPS
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                    Hono 后端 API                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────────────────────┐  │
│  │ 路由层    │  │ 中间件    │  │  SSE 流式端点            │  │
│  │ /api/*   │  │ CORS/JWT │  │  /api/chat/stream        │  │
│  └──────────┘  └──────────┘  └──────────────────────────┘  │
└─────────────────────────┬───────────────────────────────────┘
                          │
          ┌───────────────┼───────────────┐
          ▼               ▼               ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│  PostgreSQL  │ │ DeepSeek API │ │  Excel 文件   │
│  岗位数据    │ │  LLM 推理    │ │  原始数据    │
└──────────────┘ └──────────────┘ └──────────────┘
```

### Recommended Project Structure

```
kaogong/
├── frontend/                # Taro 小程序项目
│   ├── src/
│   │   ├── pages/           # 页面组件
│   │   ├── components/      # 公共组件
│   │   ├── services/        # API 调用封装
│   │   ├── app.tsx          # 应用入口
│   │   └── app.config.ts    # 小程序配置
│   ├── config/              # Taro 构建配置
│   ├── project.config.json  # 微信开发者工具配置
│   └── package.json
├── backend/                 # Hono 后端项目
│   ├── src/
│   │   ├── routes/          # API 路由
│   │   ├── middleware/       # 中间件
│   │   ├── db/              # Drizzle schema 和连接
│   │   │   ├── schema.ts    # 表定义
│   │   │   └── index.ts     # 数据库连接
│   │   ├── services/        # 业务逻辑
│   │   └── index.ts         # 入口文件
│   ├── drizzle.config.ts    # Drizzle Kit 配置
│   ├── drizzle/             # 迁移文件
│   └── package.json
├── docs/                    # 项目文档
└── CLAUDE.md
```

### Pattern 1: Taro 项目初始化

**What:** 使用 Taro CLI 创建 React + TypeScript 小程序项目
**When to use:** Phase 0 技术验证阶段
**Example:**
```bash
# 全局安装 CLI
npm install -g @tarojs/cli

# 创建项目（选择 React + TypeScript）
taro init kaogong-app

# 开发模式
cd kaogong-app
pnpm dev:weapp
```

```typescript
// src/app.config.ts
export default defineAppConfig({
  pages: [
    'pages/index/index',
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#fff',
    navigationBarTitleText: '考公选岗助手',
    navigationBarTextStyle: 'black'
  }
})
```
[Source: Context7 /nervjs/taro-docs]

### Pattern 2: Hono 后端 API 服务

**What:** 使用 Hono + @hono/node-server 搭建 HTTP API 服务
**When to use:** Phase 0 技术验证阶段
**Example:**
```typescript
// backend/src/index.ts
import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { cors } from 'hono/cors'

const app = new Hono()

app.use('/api/*', cors())

app.get('/', (c) => c.text('Hello 考公选岗助手!'))

app.get('/api/health', (c) => c.json({ status: 'ok', timestamp: new Date().toISOString() }))

serve({
  fetch: app.fetch,
  port: 3000,
})
```
[Source: https://hono.dev/docs/getting-started/nodejs]

### Pattern 3: Drizzle ORM PostgreSQL 连接

**What:** 使用 Drizzle ORM 连接 PostgreSQL 并定义 schema
**When to use:** Phase 0 技术验证阶段
**Example:**
```typescript
// backend/src/db/schema.ts
import { pgTable, serial, text, varchar, integer, timestamp } from 'drizzle-orm/pg-core'

export const positions = pgTable('positions', {
  id: serial('id').primaryKey(),
  year: integer('year').notNull(),
  department: varchar('department', { length: 255 }).notNull(),
  positionName: varchar('position_name', { length: 255 }).notNull(),
  location: varchar('location', { length: 255 }),
  education: varchar('education', { length: 50 }),
  major: text('major'),
  count: integer('count'),
  createdAt: timestamp('created_at').defaultNow(),
})

// backend/src/db/index.ts
import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import * as schema from './schema'

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
})

export const db = drizzle(pool, { schema })
```

```typescript
// backend/drizzle.config.ts
import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  out: './drizzle',
  schema: './src/db/schema.ts',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
})
```
[Source: Context7 /drizzle-team/drizzle-orm-docs]

### Pattern 4: DeepSeek API 流式调用

**What:** 使用 openai SDK 调用 DeepSeek API，支持流式响应
**When to use:** Phase 0 技术验证阶段
**Example:**
```typescript
// backend/src/services/deepseek.ts
import OpenAI from 'openai'

const client = new OpenAI({
  baseURL: 'https://api.deepseek.com',
  apiKey: process.env.DEEPSEEK_API_KEY,
})

export async function streamChat(messages: OpenAI.ChatCompletionMessageParam[]) {
  const stream = await client.chat.completions.create({
    model: 'deepseek-chat', // 注意：2026/07/24 后将弃用，需迁移到 deepseek-v4-flash
    messages,
    stream: true,
  })

  return stream
}
```
[Source: https://api-docs.deepseek.com/]

### Pattern 5: 小程序端 SSE 流式解析

**What:** 在微信小程序中使用 enableChunked 接收流式响应
**When to use:** Phase 0 技术验证阶段（关键阻塞验证项）
**Example:**
```typescript
// 小程序端流式请求
const task = Taro.request({
  url: 'https://your-api.com/api/chat/stream',
  method: 'POST',
  data: { message: '你好' },
  enableChunked: true, // 关键参数：启用分块传输
  header: {
    'content-type': 'application/json',
  },
})

task.onChunkReceived((res) => {
  // res.data 是 ArrayBuffer，需要解码
  const text = new TextDecoder().decode(res.data)
  console.log('收到数据块:', text)
  // 解析 SSE 格式：data: {...}\n\n
  // 更新 UI 显示
})
```
[Source: Context7 /nervjs/taro-docs — RequestTask.onChunkReceived]

### Anti-Patterns to Avoid

- **在小程序端直接调用 DeepSeek API：** API Key 暴露在客户端，安全风险极高。应通过后端代理调用。
- **使用 deepseek-chat 模型名长期不变：** 2026/07/24 后 deepseek-chat 将弃用，需迁移到 deepseek-v4-flash。[VERIFIED: https://api-docs.deepseek.com/]
- **小程序端解析 Excel 文件：** 包体限制 2MB（分包最大 20MB），xlsx 库体积大。应在服务端解析后入库。
- **跳过算法备案直接上线 AIGC 功能：** 微信平台要求 AIGC 类小程序提供算法备案号，未备案将被下架。

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| HTTP 请求封装 | 自己写 fetch wrapper | openai SDK | 内置重试、流式、错误处理 |
| 数据库 ORM | 手写 SQL | Drizzle ORM | 类型安全、迁移管理、防 SQL 注入 |
| ID 生成 | 自己写 UUID | nanoid | 更短、更快、URL 友好 |
| 日期处理 | 自己写 Date 格式化 | dayjs | API 简洁、体积小、链式调用 |
| 数据验证 | 手写 if/else | zod | 声明式、类型推断、错误消息 |

## Common Pitfalls

### Pitfall 1: 算法备案周期过长
**What goes wrong:** 算法备案审核需要 20-30 个工作日，如果等到技术开发完成再申请，会严重阻塞上线。
**Why it happens:** 网信办审核流程不可控，材料不完整会被退回重审。
**How to avoid:** Phase 0 第一时间启动备案申请，与技术验证并行推进。
**Warning signs:** 备案材料准备不充分、算法描述过于简单。

### Pitfall 2: DeepSeek 模型名称弃用
**What goes wrong:** 使用 deepseek-chat 或 deepseek-reasoner 作为模型名，2026/07/24 后将不可用。
**Why it happens:** DeepSeek API 更新了模型命名规范。
**How to avoid:** 使用新模型名 deepseek-v4-flash（非思考模式）和 deepseek-v4-pro（思考模式）。注意 thinking 参数需通过 extra_body 传递。
**Warning signs:** API 返回模型不存在错误。
[VERIFIED: https://api-docs.deepseek.com/]

### Pitfall 3: 小程序 enableChunked 兼容性
**What goes wrong:** enableChunked 参数在某些基础库版本下不生效，导致无法接收流式数据。
**Why it happens:** 微信小程序基础库版本差异，enableChunked 是较新加入的 API。
**How to avoid:** 在 project.config.json 中设置最低基础库版本；实测验证后记录兼容版本。
**Warning signs:** onChunkReceived 回调不触发。

### Pitfall 4: Taro CLI 与项目依赖版本不一致
**What goes wrong:** 全局安装的 @tarojs/cli 版本与项目中 @tarojs/taro 版本不匹配，导致编译错误。
**Why it happens:** npm 全局包更新后，项目依赖未同步更新。
**How to avoid:** 使用 `taro update project` 同步版本；或使用 npx 代替全局安装。
**Warning signs:** 编译时出现版本不匹配警告。

### Pitfall 5: 微信小程序域名白名单
**What goes wrong:** 小程序请求后端 API 时被拦截，因为域名未在微信后台配置。
**Why it happens:** 微信小程序要求所有网络请求的域名必须在 mp.weixin.qq.com 后台的「开发管理 → 开发设置 → 服务器域名」中配置。
**How to avoid:** 开发阶段可在微信开发者工具中勾选「不校验合法域名」；上线前必须配置正式域名（需 HTTPS）。
**Warning signs:** 真机调试时网络请求失败。

## Code Examples

### Taro 项目初始化完整流程

```bash
# 1. 安装 CLI
npm install -g @tarojs/cli

# 2. 创建项目
taro init kaogong-app
# 选择：React → TypeScript → Sass → 默认模板

# 3. 进入项目目录
cd kaogong-app

# 4. 安装依赖
pnpm install

# 5. 启动微信小程序开发模式
pnpm dev:weapp

# 6. 在微信开发者工具中打开 dist 目录预览
```
[Source: Context7 /nervjs/taro-docs]

### Hono 后端 API 服务完整示例

```typescript
// backend/src/index.ts
import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'

const app = new Hono()

// 中间件
app.use('*', logger())
app.use('/api/*', cors())

// 路由
app.get('/', (c) => c.text('考公选岗助手 API'))

app.get('/api/health', (c) => {
  return c.json({
    status: 'ok',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  })
})

// 启动服务
const port = Number(process.env.PORT) || 3000
console.log(`Server is running on http://localhost:${port}`)

serve({
  fetch: app.fetch,
  port,
})
```
[Source: https://hono.dev/docs/getting-started/nodejs]

### DeepSeek API 流式调用后端代理

```typescript
// backend/src/routes/chat.ts
import { Hono } from 'hono'
import OpenAI from 'openai'

const chat = new Hono()

const client = new OpenAI({
  baseURL: 'https://api.deepseek.com',
  apiKey: process.env.DEEPSEEK_API_KEY,
})

chat.post('/stream', async (c) => {
  const { message } = await c.req.json()

  const stream = await client.chat.completions.create({
    model: 'deepseek-chat',
    messages: [
      { role: 'system', content: '你是一个考公选岗助手，帮助用户分析岗位。' },
      { role: 'user', content: message },
    ],
    stream: true,
  })

  // 返回 SSE 格式
  return c.streamText(async (streamWriter) => {
    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || ''
      if (content) {
        streamWriter.write(`data: ${JSON.stringify({ content })}\n\n`)
      }
    }
    streamWriter.write('data: [DONE]\n\n')
  })
})

export default chat
```
[Source: https://api-docs.deepseek.com/ + https://hono.dev]

### 小程序端 SSE 解析

```typescript
// frontend/src/services/chat.ts
import Taro from '@tarojs/taro'

interface StreamCallbacks {
  onMessage: (content: string) => void
  onDone: () => void
  onError: (error: Error) => void
}

export function streamChat(message: string, callbacks: StreamCallbacks) {
  const task = Taro.request({
    url: `${API_BASE_URL}/api/chat/stream`,
    method: 'POST',
    data: { message },
    enableChunked: true,
    header: {
      'content-type': 'application/json',
    },
  })

  let buffer = ''

  task.onChunkReceived((res) => {
    try {
      const text = new TextDecoder().decode(res.data)
      buffer += text

      // 解析 SSE 格式
      const lines = buffer.split('\n')
      buffer = lines.pop() || '' // 保留未完成的行

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6).trim()
          if (data === '[DONE]') {
            callbacks.onDone()
            return
          }
          try {
            const parsed = JSON.parse(data)
            if (parsed.content) {
              callbacks.onMessage(parsed.content)
            }
          } catch {
            // 忽略解析错误
          }
        }
      }
    } catch (error) {
      callbacks.onError(error as Error)
    }
  })

  return task
}
```
[Source: Context7 /nervjs/taro-docs — RequestTask.onChunkReceived]

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| deepseek-chat 模型名 | deepseek-v4-flash | 2026/07/24 弃用 | 需在代码中使用新模型名 |
| deepseek-reasoner 模型名 | deepseek-v4-pro (thinking mode) | 2026/07/24 弃用 | 需在代码中使用新模型名 |
| Prisma ORM | Drizzle ORM | 2024-2025 趋势 | Drizzle 更轻量，serverless 友好 |
| Express/Koa | Hono | 2024-2025 趋势 | Hono 原生 TS，更现代的 API |

**Deprecated/outdated:**
- deepseek-chat / deepseek-reasoner: 2026/07/24 后弃用，需迁移到 deepseek-v4-flash / deepseek-v4-pro [VERIFIED: https://api-docs.deepseek.com/]

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | 算法备案审核周期约 20-30 个工作日 | Common Pitfalls | 如果周期更长，会进一步延迟上线时间 |
| A2 | 微信小程序 AIGC 类目要求提供算法备案号 | Architecture Patterns | 如果不需要备案号，可简化合规流程 |
| A3 | 企业主体注册需要对公银行账户 | Environment Availability | 如果个人开发者可注册，可省去企业注册步骤 |
| A4 | enableChunked 在当前微信基础库版本下可用 | Code Examples | 如果不可用，需要寻找替代方案（如 WebSocket） |
| A5 | Hono 的 streamText 方法支持 SSE 格式输出 | Code Examples | 如果不支持，需要手动构造 SSE 响应 |

## Open Questions (RESOLVED)

1. **算法备案的具体材料清单** — (RESOLVED)
   - Resolution: 通过 beian.cac.gov.cn 获取最新材料清单，计划 00-01 Task 2 checkpoint 引导用户完成
   - Action: 用户在执行 Task 2 时自行查阅并准备材料

2. **微信小程序 AIGC 类目的具体审核标准** — (RESOLVED)
   - Resolution: 咨询微信开放平台客服获取最新审核标准，计划 00-01 Task 1 checkpoint 引导用户完成
   - Action: 用户在执行 Task 1 时自行咨询确认

3. **enableChunked 的最低基础库版本要求** — (RESOLVED)
   - Resolution: 在微信开发者工具中实测验证，计划 00-02 Task 3 自动化验证
   - Action: Task 3 的 verify 步骤包含 enableChunked 功能测试

4. **企业主体注册 vs 个人主体的差异** — (RESOLVED)
   - Resolution: AIGC 类小程序要求企业主体，个人主体无法上架。优先选择企业主体注册。
   - Action: 计划 00-01 Task 1 已明确要求企业主体注册

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Taro + Hono | ✓ | v24.15.0 | — |
| npm | 包管理 | ✓ | 11.12.1 | — |
| pnpm | 包管理（推荐） | ✓ | 10.33.3 | npm |
| Docker | 本地 PostgreSQL | ✓ | 29.5.2 | Neon/Supabase 免费层 |
| PostgreSQL | 数据存储 | ✗ | — | Docker 启动或 Neon 免费层 |
| tsx | TS 运行 | ✗ | — | npx tsx 或 ts-node |
| 微信开发者工具 | 小程序调试 | ? | — | 必须手动安装 |
| 营业执照 | 企业注册 | ? | — | 无 fallback，必须有企业主体 |
| 域名 + HTTPS | 小程序上线 | ? | — | 开发阶段可用 localhost |

**Missing dependencies with no fallback:**
- 营业执照/企业主体：必须注册企业或使用个体工商户
- 微信开发者工具：必须手动下载安装

**Missing dependencies with fallback:**
- PostgreSQL：可用 Docker 启动本地实例，或使用 Neon/Supabase 免费层
- tsx：可用 npx tsx 代替全局安装

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | 待定（Phase 0 为技术验证，暂无测试框架） |
| Config file | none — see Wave 0 |
| Quick run command | `npm test`（待配置） |
| Full suite command | `npm test`（待配置） |

### Phase Requirements → Test Map

Phase 0 为运营前置准备，无 v1 需求映射。验证标准为：
- 成功标准 1：企业注册完成，获得 AppID（手动验证）
- 成功标准 2：算法备案编号获取（手动验证）
- 成功标准 3：法律文本就绪（手动验证）
- 成功标准 4：技术栈 hello world 跑通（自动化验证）
- 成功标准 5：DeepSeek 流式调用验证（自动化验证）

### Wave 0 Gaps

- [ ] `backend/src/index.ts` — Hono hello world 服务
- [ ] `frontend/src/app.tsx` — Taro 项目初始化
- [ ] `backend/src/routes/chat.ts` — DeepSeek 流式调用端点
- [ ] `frontend/src/services/chat.ts` — 小程序端 SSE 解析
- [ ] Docker Compose 配置 — 本地 PostgreSQL 启动

## Sources

### Primary (HIGH confidence)
- Context7 /nervjs/taro-docs — Taro 4 项目初始化、编译命令、RequestTask.onChunkReceived
- Context7 /drizzle-team/drizzle-orm-docs — PostgreSQL schema 定义、连接配置、迁移工作流
- https://hono.dev/docs/getting-started/nodejs — Hono Node.js 服务器搭建
- https://api-docs.deepseek.com/ — DeepSeek API 端点、认证、模型名弃用通知
- https://developers.weixin.qq.com/miniprogram/introduction/ — 微信小程序注册流程
- https://developers.weixin.qq.com/miniprogram/product/material/ — AIGC 类目审核要求

### Secondary (MEDIUM confidence)
- npm registry — 各包最新版本号验证
- Context7 /websites/hono_dev — Hono CORS 中间件配置

### Tertiary (LOW confidence)
- WebSearch — 算法备案具体流程和材料清单（信息来源不明确，建议直接查阅 beian.cac.gov.cn）
- WebSearch — 企业注册所需材料（基于训练数据，建议查阅 mp.weixin.qq.com）

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — 版本号通过 npm registry 验证，官方文档确认
- Architecture: MEDIUM — 架构模式基于官方文档，但需要实测验证
- Pitfalls: MEDIUM — 部分基于训练数据，需要实际验证
- 合规流程: LOW — 算法备案和企业注册信息基于训练数据，政策可能已更新

**Research date:** 2026-05-28
**Valid until:** 2026-06-28（合规政策可能随时更新，建议定期检查）
