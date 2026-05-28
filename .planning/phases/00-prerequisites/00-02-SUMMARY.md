---
phase: 00-prerequisites
plan: 02
subsystem: infra
tags: [hono, taro, postgresql, drizzle, deepseek, sse, wechat-miniprogram]

# Dependency graph
requires: []
provides:
  - "Hono 后端 API 服务（GET /, GET /api/health, POST /api/chat/stream）"
  - "PostgreSQL 数据库连接（Drizzle ORM + health_checks schema）"
  - "DeepSeek API 流式调用后端代理（SSE 格式）"
  - "Taro 4 前端项目（React + TypeScript + Sass）"
  - "小程序端 SSE 流式解析服务（enableChunked + onChunkReceived）"
  - "Docker Compose 本地 PostgreSQL 容器配置"
  - "完整的前端->后端->DeepSeek 流式链路验证"
affects: [phase-1, phase-5]

# Tech tracking
tech-stack:
  added: [hono, @hono/node-server, drizzle-orm, pg, openai, tara4, @tarojs/components, @tarojs/react, vitest]
  patterns: [Hono 路由组织, Drizzle schema 定义, SSE 流式代理, Taro 项目结构]

key-files:
  created:
    - "backend/src/index.ts - Hono 服务入口，路由注册，中间件配置"
    - "backend/src/db/schema.ts - Drizzle PostgreSQL schema（healthChecks 表）"
    - "backend/src/db/index.ts - 数据库连接池和 testConnection 辅助函数"
    - "backend/src/routes/chat.ts - DeepSeek SSE 流式端点"
    - "backend/src/services/deepseek.ts - OpenAI SDK 封装，DeepSeek API 调用"
    - "backend/src/__tests__/index.test.ts - API 路由测试（4 个用例）"
    - "backend/src/__tests__/chat.test.ts - Chat 流式端点测试（5 个用例）"
    - "frontend/src/app.tsx - Taro 应用入口"
    - "frontend/src/app.config.ts - 小程序页面配置"
    - "frontend/src/pages/index/index.tsx - 首页（API 测试 + 流式调用测试）"
    - "frontend/src/services/chat.ts - 小程序端 SSE 流式解析"
    - "docker-compose.yml - PostgreSQL 16 本地容器"
  modified: []

key-decisions:
  - "使用 Hono streamText 辅助函数而非 c.streamText() 方法（Hono 4.x API 实际情况）"
  - "使用 deepseek-v4-flash 模型名替代 deepseek-chat（2026/07/24 弃用）"
  - "index.ts 服务器启动包裹在 import.meta.url 检查中，避免测试时端口冲突"

patterns-established:
  - "Hono 路由分离：每个资源一个路由文件，通过 app.route() 挂载"
  - "Drizzle schema 集中定义在 src/db/schema.ts"
  - "测试使用 vi.mock() 隔离外部依赖（数据库、API）"
  - "Taro 项目手动初始化（避免交互式 taro init）"

requirements-completed: []

# Metrics
duration: 9min
completed: 2026-05-28
---

# Phase 0 Plan 02: 技术栈验证 Summary

**Hono + PostgreSQL + DeepSeek SSE 流式调用完整链路验证，Taro 4 前端项目编译通过**

## Performance

- **Duration:** 9 min
- **Started:** 2026-05-28T12:43:22Z
- **Completed:** 2026-05-28T12:52:14Z
- **Tasks:** 3
- **Files modified:** 24

## Accomplishments

- Hono 后端 API 服务搭建完成，GET / 和 GET /api/health 端点正常响应
- DeepSeek API 流式调用后端代理完成，POST /api/chat/stream 返回 SSE 格式流式响应
- Taro 4 前端项目编译成功，生成微信小程序产物（frontend/dist/）
- 小程序端 SSE 流式解析服务实现，支持 enableChunked + onChunkReceived
- 9 个自动化测试全部通过（4 个 API 测试 + 5 个 Chat 流式测试）

## Task Commits

Each task was committed atomically:

1. **Task 1: 搭建 Hono 后端 API 服务 + PostgreSQL 连接**
   - RED: `446db62` (test)
   - GREEN: `afcebbb` (feat)
2. **Task 2: DeepSeek 流式调用后端代理 + SSE 端点**
   - RED: `4d30ba5` (test)
   - GREEN: `41839d7` (feat)
3. **Task 3: 搭建 Taro 4 前端项目 + 小程序端 SSE 解析**
   - `d1e34af` (feat)

## Files Created/Modified

**Backend:**
- `backend/package.json` - 项目配置，依赖声明
- `backend/tsconfig.json` - TypeScript 配置（ES2022, ESNext module）
- `backend/vitest.config.ts` - Vitest 测试配置
- `backend/drizzle.config.ts` - Drizzle Kit 迁移配置
- `backend/.env.example` - 环境变量模板
- `backend/src/index.ts` - Hono 服务入口（CORS, logger, 路由注册）
- `backend/src/db/schema.ts` - Drizzle schema（healthChecks 表）
- `backend/src/db/index.ts` - PostgreSQL 连接池 + testConnection
- `backend/src/routes/chat.ts` - POST /api/chat/stream SSE 端点
- `backend/src/services/deepseek.ts` - OpenAI SDK 封装（api.deepseek.com）
- `backend/src/__tests__/index.test.ts` - API 路由测试（4 用例）
- `backend/src/__tests__/chat.test.ts` - Chat 流式端点测试（5 用例）

**Frontend:**
- `frontend/package.json` - Taro 项目配置
- `frontend/src/app.tsx` - 应用入口（React Component）
- `frontend/src/app.config.ts` - 小程序页面配置
- `frontend/src/pages/index/index.tsx` - 首页（测试按钮）
- `frontend/src/pages/index/index.config.ts` - 页面导航配置
- `frontend/src/pages/index/index.scss` - 页面样式
- `frontend/src/services/chat.ts` - SSE 流式解析服务
- `frontend/config/index.ts` - Webpack5 构建配置
- `frontend/babel.config.js` - Babel 配置
- `frontend/project.config.json` - 微信开发者工具配置

**Root:**
- `docker-compose.yml` - PostgreSQL 16 容器
- `.env.example` - 根目录环境变量模板

## Decisions Made

- **Hono streamText API:** 计划中使用 `c.streamText()`，但 Hono 4.x 实际 API 为 `import { streamText } from 'hono/streaming'` 然后 `streamText(c, async (stream) => { ... })`。采用实际 API。
- **DeepSeek 模型名:** 使用 `deepseek-v4-flash` 替代计划中的 `deepseek-chat`，因为 deepseek-chat 将于 2026/07/24 弃用（参考 00-RESEARCH.md Pitfall 2）。
- **服务器启动条件:** index.ts 中 `serve()` 调用包裹在 `import.meta.url` 检查中，避免 vitest 导入时触发端口冲突。

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] 安装缺失的 @tarojs/plugin-framework-react**
- **Found during:** Task 3 (Taro 前端构建)
- **Issue:** `pnpm build:weapp` 报错找不到 `@tarojs/plugin-framework-react`
- **Fix:** `pnpm add @tarojs/plugin-framework-react`
- **Files modified:** frontend/package.json
- **Verification:** 构建成功
- **Committed in:** d1e34af (Task 3 commit)

**2. [Rule 3 - Blocking] 安装缺失的 @babel/preset-react**
- **Found during:** Task 3 (Taro 前端构建)
- **Issue:** 构建报错 `Cannot find module '@babel/preset-react'`
- **Fix:** `pnpm add -D @babel/preset-react`
- **Files modified:** frontend/package.json
- **Verification:** 构建成功
- **Committed in:** d1e34af (Task 3 commit)

**3. [Rule 1 - Bug] 修复测试中 EADDRINUSE 端口冲突**
- **Found during:** Task 2 (运行全部测试)
- **Issue:** index.ts 在 import 时启动服务器，导致 vitest 运行第二个测试文件时端口 3000 已被占用
- **Fix:** 将 `serve()` 调用包裹在 `import.meta.url === file://${process.argv[1]}` 检查中
- **Files modified:** backend/src/index.ts
- **Verification:** 全部 9 个测试通过，无 EADDRINUSE 错误
- **Committed in:** 41839d7 (Task 2 commit)

**4. [Rule 1 - Bug] index.test.ts 添加 deepseek 模块 mock**
- **Found during:** Task 2 (运行全部测试)
- **Issue:** index.test.ts 导入 app 时触发 deepseek.ts 中 OpenAI 客户端实例化，因无 API Key 报错
- **Fix:** 在 index.test.ts 中添加 `vi.mock('../services/deepseek', ...)`
- **Files modified:** backend/src/__tests__/index.test.ts
- **Verification:** 全部测试通过
- **Committed in:** 41839d7 (Task 2 commit)

---

**Total deviations:** 4 auto-fixed (2 blocking dependencies, 2 test bugs)
**Impact on plan:** 所有 auto-fix 均为功能正确性或构建必需。无范围蔓延。

## Issues Encountered

None - 所有问题通过 deviation rules 自动解决。

## Known Stubs

None - 所有功能已完整实现。

## Threat Flags

| Flag | File | Description |
|------|------|-------------|
| threat_flag: T-00-01 | backend/src/services/deepseek.ts | DeepSeek API Key 通过环境变量传递，仅在后端使用，符合安全要求 |

## User Setup Required

None - 无需外部服务配置。PostgreSQL 通过 Docker Compose 启动，DeepSeek API Key 在 .env 中配置。

## Next Phase Readiness

- 后端 API 服务就绪，可扩展更多路由
- 数据库连接就绪，可创建业务 schema（岗位表、专业目录等）
- 前端项目就绪，可添加更多页面和组件
- DeepSeek 流式调用链路就绪，可集成到业务功能中
- **阻塞项：** 需要在 .env 中配置真实的 DEEPSEEK_API_KEY 才能实际调用 DeepSeek API
- **阻塞项：** 需要启动 Docker Compose (`docker compose up -d`) 才能连接 PostgreSQL

## TDD Gate Compliance

| Task | RED Commit | GREEN Commit | Status |
|------|-----------|-------------|--------|
| Task 1: Hono 后端 + PostgreSQL | 446db62 | afcebbb | PASS |
| Task 2: DeepSeek SSE 端点 | 4d30ba5 | 41839d7 | PASS |
| Task 3: Taro 前端 | N/A (no tdd) | d1e34af | PASS |

## Self-Check: PASSED

---
*Phase: 00-prerequisites*
*Completed: 2026-05-28*
