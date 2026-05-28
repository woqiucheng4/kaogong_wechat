<!-- GSD:project-start source:PROJECT.md -->
## Project

**考公 AI 选岗助手**

面向考公考编人群的 AI 智能选岗分析工具，以微信小程序形式提供服务。用户输入学历、专业、年龄、意向地区等条件，AI 基于历年官方岗位表数据，匹配可报岗位并给出竞争分析、分数线参考和个性化推荐。

只做选岗这一个功能，做到极致。不做题库、不做资讯、不做社区。

**Core Value:** 用 AI 消除考公选岗的信息差——让每个考生都能像有内部信息一样，找到最适合自己的岗位。

### Constraints

- **数据**：依赖官方公开的 Excel 岗位表，格式可能逐年变化
- **平台**：微信小程序技术限制（包体大小、API 调用限制）
- **规模**：个人开发者，优先 MVP 验证
- **合规**：不爬取竞争对手数据，仅使用官方公开数据
<!-- GSD:project-end -->

<!-- GSD:stack-start source:research/STACK.md -->
## Technology Stack

## Recommended Stack
### Core Technologies
| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Taro | 4.2.0 | 跨端小程序框架 | React 生态 + TypeScript 原生支持，编译到微信小程序。个人开发者用 React 写 UI 比原生 WXML/WXSS 效率高得多，且未来可扩展到 H5/App。Taro 4 已成熟稳定，京东背书，社区活跃 |
| TypeScript | 5.x | 类型安全 | 岗位数据结构复杂（字段多、类型杂），类型系统能显著减少运行时 bug。Taro 4 原生支持 TS |
| Node.js | 20 LTS | 后端运行时 | 与前端同语言，个人开发者上下文切换成本低。LTS 版本稳定可靠 |
| Hono | 4.12.x | 后端 HTTP 框架 | 极轻量（~14KB）、高性能、原生 TypeScript。支持部署到 Cloudflare Workers / Vercel / 腾讯云函数等 serverless 平台，也支持普通 Node.js 服务器。比 Express 更现代，比 NestJS 更轻 |
| DeepSeek API | V3 / R1 | LLM 推理 | 性价比最高的中国大模型 API，OpenAI 兼容接口。deepseek-chat (V3) 用于常规推荐，deepseek-reasoner (R1) 用于深度分析（付费功能）。输入约 ¥1/百万token，输出约 ¥2/百万token |
| PostgreSQL | 16+ | 关系型数据库 | 岗位数据天然适合关系型模型（岗位表、年份、竞争比、分数线有明确关联）。支持复杂查询（多条件筛选、聚合统计）。比 MongoDB 更适合结构化数据 |
| Drizzle ORM | 0.45.x | TypeScript ORM | 轻量、类型安全、接近 SQL 的 API。比 Prisma 更轻（无 binary engine），部署到 serverless 更方便。2025 年增长最快的 TS ORM |
| ExcelJS | 4.4.0 | Excel 文件解析 | 成熟稳定、MIT 许可、支持读取 xlsx。社区版完全免费（SheetJS 社区版有部分功能限制）。服务端解析后入库，不在小程序端处理 |
### Supporting Libraries
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| openai (npm) | 6.x | LLM API 客户端 | DeepSeek API 兼容 OpenAI 接口格式，直接用 openai SDK + 自定义 baseURL 即可调用，无需额外 SDK |
| zod | 3.x | 数据验证 | 用户输入验证、Excel 解析后的数据校验、API 请求参数校验 |
| nanoid | 5.x | ID 生成 | 生成短唯一 ID（岗位记录、会话等） |
| dayjs | 1.x | 日期处理 | 岗位表年份处理、数据时间线展示 |
| cors | 2.x | 跨域处理 | 后端 API 跨域配置（Hono 内置中间件） |
| jsonwebtoken | 9.x | JWT 认证 | 小程序用户登录态管理，微信 openid 绑定 |
### Development Tools
| Tool | Purpose | Notes |
|------|---------|-------|
| WeChat DevTools | 小程序调试/预览 | 官方 IDE，必须安装。Taro 编译产物在此预览 |
| pnpm | 包管理 | 比 npm 更快、磁盘占用更小。monorepo 友好 |
| ESLint + Prettier | 代码规范 | Taro 4 项目自带配置，保持一致即可 |
| tsx | TS 运行 | 后端开发时直接运行 TypeScript，无需编译步骤 |
## Installation
# 前端（Taro 项目）
# 后端核心
# 开发依赖
# 数据库（推荐 Neon / Supabase 免费层，或本地 PostgreSQL）
# Drizzle schema 定义后运行：
## Alternatives Considered
| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| Taro 4 (React) | uni-app (Vue) | 如果开发者更熟悉 Vue 生态，uni-app 是更好的选择。uni-app 在国内小程序生态中插件市场更丰富，DCloud 工具链更完整。但 React 生态整体更强，TypeScript 体验更好 |
| Taro 4 | 原生开发 | 如果只做微信小程序且功能简单（不需要未来扩展到 H5/App），原生开发包体最小、性能最好。但 UI 开发效率低，且没有组件复用能力 |
| DeepSeek API | 通义千问 (Qwen) | 如果需要更长上下文（Qwen-Long 支持超长文本）或阿里云生态整合。Qwen 产品线最全，但价格略高于 DeepSeek |
| DeepSeek API | 智谱 GLM | 如果需要免费额度（GLM-4-Flash 免费），适合开发测试阶段。但推理能力不如 DeepSeek-R1 |
| PostgreSQL + Drizzle | 微信云开发云数据库 | 如果想零运维、快速上线 MVP，云开发内置 MongoDB-like 数据库开箱即用。但 schema 灵活性差、查询能力弱、vendor lock-in 严重 |
| Hono | Express / Koa | 老项目迁移或需要庞大中间件生态时。Express 生态最全但代码风格老旧。Hono 是 2025 年新项目首选 |
| Hono | NestJS | 需要企业级架构（DI、模块化、微服务）时。但对个人开发者 MVP 来说过于重量级 |
| ExcelJS | SheetJS (xlsx) | SheetJS 社区版功能受限（部分高级功能需商业许可）。ExcelJS 完全 MIT 开源，功能够用 |
## What NOT to Use
| Avoid | Why | Use Instead |
|-------|-----|-------------|
| 微信小程序原生云开发（作为唯一后端） | MongoDB-like 数据库不适合结构化岗位数据的复杂查询；云函数冷启动影响 LLM 调用体验；vendor lock-in 严重，后续迁移成本高 | 自建 Node.js 后端 + PostgreSQL，部署到 serverless 平台 |
| 百度文心一言 API (ERNIE) | 生态封闭、API 文档质量差、定价不透明。与 OpenAI 接口不兼容，需专用 SDK | DeepSeek（OpenAI 兼容、价格透明、文档清晰） |
| SheetJS 社区版 | 社区版有功能限制（如不支持某些写入操作），商业使用需付费 | ExcelJS（MIT 许可，完全免费） |
| Prisma（在这个项目中） | Prisma 有 binary engine，部署到 serverless/边缘函数时包体大、冷启动慢。对个人项目来说 Drizzle 更轻量 | Drizzle ORM（纯 TypeScript，无 binary 依赖） |
| Koa / Express | 代码风格老旧，TypeScript 支持需要额外配置。2025 年新项目没有理由选择 | Hono（原生 TS、更现代的 API、serverless 友好） |
| 在小程序端做 Excel 解析 | 小程序包体限制 2MB（分包最大 20MB），xlsx 解析库体积大、解析慢 | 服务端解析后入库，小程序只查询结构化数据 |
| 月之暗面 Kimi API | 价格偏高（¥60/百万token），且主要优势是长上下文，本项目不需要 | DeepSeek（价格低一个数量级，能力足够） |
## Stack Patterns by Variant
- 前端改用 uni-app + Vue 3 + TypeScript
- UI 组件库用 uni-ui 或 uView Plus
- 其他后端技术栈不变
- 理由：框架选型应匹配开发者技能栈，强行用不熟悉的框架会降低开发效率
- 后端改用微信云开发（云函数 + 云数据库）
- Excel 解析改为脚本预处理后手动导入云数据库
- 放弃 PostgreSQL 的复杂查询能力
- 理由：零服务器成本、免域名备案、微信鉴权开箱即用。但后续扩展受限
- 数据库用 Neon PostgreSQL 免费层（0.5GB）
- 后端部署到 Vercel 免费层（Hobby plan）
- LLM 用智谱 GLM-4-Flash（免费额度）
- 理由：可以零成本跑起来，但性能和稳定性有上限
## Version Compatibility
| Package A | Compatible With | Notes |
|-----------|-----------------|-------|
| @tarojs/cli@4.2.0 | React 18.x, Node 18+ | Taro 4 默认使用 React 18 |
| openai@6.x | Node 18+ | 需要 native fetch 支持 |
| drizzle-orm@0.45.x | TypeScript 5.x | 类型推断依赖 TS 5 特性 |
| hono@4.x | Node 18+ | 使用 Web Standard API |
| exceljs@4.4.x | Node 18+ | 无特殊兼容要求 |
## Key Architecture Decision: LLM 调用方式
## Sources
- [Taro 官方文档](https://taro.jd.com/) — Taro 4.x 版本信息、React 18 支持（HIGH confidence）
- [uni-app 官方文档](https://uniapp.dcloud.net.cn/) — uni-app 框架对比参考（HIGH confidence）
- [DeepSeek API 文档](https://platform.deepseek.com/api-docs) — API 定价、OpenAI 兼容接口（HIGH confidence）
- [ExcelJS GitHub](https://github.com/exceljs/exceljs) — MIT 许可、xlsx 解析能力（HIGH confidence）
- [Hono 官方文档](https://hono.dev/) — 框架特性、部署平台支持（HIGH confidence）
- [Drizzle ORM](https://orm.drizzle.team/) — TypeScript ORM 对比（MEDIUM confidence，基于社区趋势判断）
- [OpenAI Node SDK](https://github.com/openai/openai-node) — 自定义 baseURL 配置（HIGH confidence）
- npm registry — 各包最新版本号验证（HIGH confidence）
<!-- GSD:stack-end -->

<!-- GSD:conventions-start source:CONVENTIONS.md -->
## Conventions

Conventions not yet established. Will populate as patterns emerge during development.
<!-- GSD:conventions-end -->

<!-- GSD:architecture-start source:ARCHITECTURE.md -->
## Architecture

Architecture not yet mapped. Follow existing patterns found in the codebase.
<!-- GSD:architecture-end -->

<!-- GSD:skills-start source:skills/ -->
## Project Skills

No project skills found. Add skills to any of: `.claude/skills/`, `.agents/skills/`, `.cursor/skills/`, `.github/skills/`, or `.codex/skills/` with a `SKILL.md` index file.
<!-- GSD:skills-end -->

<!-- GSD:workflow-start source:GSD defaults -->
## GSD Workflow Enforcement

Before using Edit, Write, or other file-changing tools, start work through a GSD command so planning artifacts and execution context stay in sync.

Use these entry points:
- `/gsd-quick` for small fixes, doc updates, and ad-hoc tasks
- `/gsd-debug` for investigation and bug fixing
- `/gsd-execute-phase` for planned phase work

Do not make direct repo edits outside a GSD workflow unless the user explicitly asks to bypass it.
<!-- GSD:workflow-end -->



<!-- GSD:profile-start -->
## Developer Profile

> Profile not yet configured. Run `/gsd-profile-user` to generate your developer profile.
> This section is managed by `generate-claude-profile` -- do not edit manually.
<!-- GSD:profile-end -->
