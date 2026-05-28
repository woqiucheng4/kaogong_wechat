# Project Research Summary

**Project:** 考公选岗 AI 工具
**Domain:** 公务员考试职位选择工具（微信小程序 + LLM）
**Researched:** 2026-05-28
**Confidence:** MEDIUM-HIGH

## Executive Summary

这是一个面向中国公务员考试考生的微信小程序工具，核心价值是将"手动筛选职位表"升级为"AI 智能推荐选岗"。产品通过解析国考官方 Excel 职位表，结合用户条件（专业、学历、年龄等）进行智能匹配，并利用 LLM 生成个性化推荐理由和竞争分析。竞品（粉笔、华图、中公）主要提供筛选功能，本产品的差异化在于 AI 推荐层。

推荐技术栈以 Taro 4（React）+ Hono + PostgreSQL + DeepSeek API 为核心，采用"先筛选后生成"的架构模式：用结构化查询做硬性条件过滤，再让 LLM 从候选集中生成推荐理由。这种分离设计能有效控制 LLM 调用成本、避免幻觉风险、并保证响应速度在 5 秒以内。项目适合个人开发者独立完成 MVP，但有几个必须前置处理的阻塞项：企业主体注册小程序、算法备案、以及 iOS 虚拟支付限制的变现策略。

最大的风险集中在三个领域：(1) Excel 解析器的健壮性——国考岗位表格式逐年微调，解析器必须用列名匹配而非硬编码索引，并建立回归测试集；(2) LLM 幻觉——推荐结果中的数字必须全部来自数据库，不能让 LLM 编造竞争比或分数线数据；(3) 专业匹配准确性——这是考公选岗中最复杂的问题，绝不能用字符串模糊匹配，必须建立结构化专业目录映射表。

## Key Findings

### Recommended Stack

基于官方文档和社区验证，推荐以下核心栈（详见 [STACK.md](STACK.md)）：

**Core technologies:**
- **Taro 4.2 (React + TypeScript):** 跨端小程序框架，React 生态成熟，TS 原生支持，编译到微信小程序
- **Hono 4.x:** 极轻量后端框架，原生 TypeScript，serverless 友好（Cloudflare Workers / Vercel / 腾讯云函数）
- **PostgreSQL 16+:** 关系型数据库，适合结构化岗位数据的复杂查询（多条件筛选、聚合统计）
- **Drizzle ORM 0.45.x:** 轻量 TS ORM，无 binary engine，比 Prisma 更适合 serverless 部署
- **DeepSeek API (V3/R1):** 性价比最高的中国大模型 API，OpenAI 兼容接口，输入约 ¥1/百万token
- **ExcelJS 4.4:** MIT 许可的 Excel 解析库，服务端解析后入库

**Key integration pattern:** 小程序通过后端 API 调用 DeepSeek，不直接暴露 API Key。使用 openai npm 包 + 自定义 baseURL 调用 DeepSeek，无需额外 SDK。

### Expected Features

详见 [FEATURES.md](FEATURES.md)。基于竞品分析（粉笔、华图、中公）和用户需求推导：

**Must have (table stakes):**
- 职位筛选（按专业、学历、政治面貌、地区等条件）— 所有竞品的核心功能
- 国考职位表数据（Excel 解析入库）— 没有数据就没有产品
- 岗位详情展示（招录部门、岗位代码、专业要求、学历、招录人数）
- 多维度筛选组合（同时按多个条件筛选）
- 收藏/对比功能（辅助用户在多个候选岗位间决策）

**Should have (competitive):**
- AI 智能推荐 — 核心差异化，从"筛选"升级为"推荐"
- 个性化推荐理由 — LLM 生成自然语言解释匹配逻辑
- 竞争比分析 — 历年报名人数/录取比例，用户最关心的数据
- 进面分数线参考 — 近 3-5 年数据，评估上岸难度

**Defer (v2+):**
- 省考数据（先用国考验证产品）
- 报考难度评估（综合分析，提升决策质量）
- 岗位对比分析（深度横向对比）
- 题库/刷题、资讯推送、社区功能（明确不做，避免与粉笔华图正面竞争）

**Monetization:** 免费增值模式。基础筛选免费（吸引用户），AI 推荐+完整竞争数据付费（9.9-199 元区间）。iOS 端需特殊处理虚拟支付限制。

### Architecture Approach

采用前后端分离架构（详见 [ARCHITECTURE.md](ARCHITECTURE.md)）。小程序前端负责 UI 展示和用户交互，后端（Hono）负责业务逻辑、LLM 调用代理和数据持久化。数据流分两条关键路径：(1) 条件输入 -> 结构化查询过滤 -> 内存评分排序 -> 结果列表；(2) 用户选择岗位 -> 构建 Prompt + 候选数据 -> DeepSeek API 流式调用 -> 前端流式渲染。

**Major components:**
1. **岗位匹配服务** — 结构化查询做硬性条件过滤，内存计算做软性评分排序，LLM 不参与筛选
2. **LLM 分析服务** — Prompt 模板化、流式响应代理（enableChunked + SSE 解析）、结果缓存
3. **数据解析层** — Excel 解析器（列名映射、编码检测、合并单元格处理）、专业目录映射树
4. **用户管理服务** — 微信登录（code2session）、付费状态校验、使用记录

**Key patterns:**
- 流式响应代理：后端转发 LLM SSE 流，小程序 enableChunked 接收，实现打字机效果
- 分层岗位匹配：SQL WHERE 做硬性过滤 -> 内存做软性评分 -> LLM 做推荐理由生成
- LLM 响应缓存：基于参数哈希缓存，相同条件直接返回缓存结果
- 专业目录映射树：教育部专业目录的树形结构，支持从具体专业到大类的映射

### Critical Pitfalls

从 10 个陷阱中筛选出最关键的 5 个（详见 [PITFALLS.md](PITFALLS.md)）：

1. **Excel 解析器崩溃** — 国考岗位表格式逐年微调（列名顺序、合并单元格、编码问题）。必须用列名匹配+容错机制，建立"列名映射表"，用 3+ 年数据做回归测试。**Phase 1 解决。**

2. **LLM 幻觉导致虚假数据** — LLM 会编造不存在的岗位或捏造竞争比/分数线。架构上必须分离"检索"和"生成"，所有数字来自数据库而非 LLM 输出，做后处理校验。**Phase 2 解决。**

3. **专业匹配错误** — 最严重的信任事故。绝不能用字符串模糊匹配，必须建立结构化专业目录映射表，区分精确匹配/大类匹配/模糊匹配的置信度，始终提示"需自行核实"。**Phase 1 解决。**

4. **微信审核被驳回** — AIGC 类小程序审核严格，需要企业主体 + 算法备案 + AI 内容标识 + 内容安全过滤 + 用户协议/隐私政策。**Phase 0 前置解决，是阻塞项。**

5. **iOS 虚拟支付限制** — 考公人群中 iPhone 占比 30-50%，iOS 端不允许直接虚拟支付。需要 iOS 端隐藏支付入口或引导至其他端完成支付。**Phase 2 设计时考虑。**

## Implications for Roadmap

基于研究发现，建议分 5 个阶段构建：

### Phase 0: 前置准备（阻塞项）
**Rationale:** 资质、备案、法律文本是上线的硬性前置条件，不完成就无法提交审核
**Delivers:** 企业主体小程序注册完成、算法备案编号、用户协议和隐私政策、免责声明模板
**Addresses:** 微信审核合规（PITFALL 陷阱 4）、法律风险（PITFALL 陷阱 9）
**Avoids:** 开发完成后才发现资质不全导致返工

### Phase 1: 数据层 + 核心筛选
**Rationale:** 没有数据就没有产品，数据层是一切功能的地基。Excel 解析器和专业匹配是技术风险最高的部分，必须先稳定
**Delivers:** Excel 解析器（健壮、可维护）、PostgreSQL 岗位表、专业目录映射表、职位筛选 API、条件输入页面、岗位列表页面、收藏/对比功能
**Addresses:** 国考职位表数据、职位筛选、多维度筛选组合、岗位详情展示、收藏/对比功能（FEATURES 表赌注全部完成）
**Avoids:** Excel 解析崩溃（PITFALL 1）、专业匹配错误（PITFALL 3）、历史数据结构缺失（PITFALL 6）

### Phase 2: AI 推荐层 + 变现
**Rationale:** 核心差异化功能，在数据层稳定后接入。"先筛选后生成"架构确保 LLM 只做推荐理由生成，不做筛选
**Delivers:** LLM 服务封装（DeepSeek API + 流式响应）、AI 推荐页面（流式渲染）、竞争比分析、进面分数线参考、微信登录、付费校验（含 iOS 特殊处理）、微信支付
**Addresses:** AI 智能推荐、个性化推荐理由、竞争比分析、进面分数线参考（FEATURES 差异化功能）
**Avoids:** LLM 幻觉（PITFALL 2）、响应慢/成本高（PITFALL 7）、iOS 支付限制（PITFALL 5）

### Phase 3: 体验增强 + 优化
**Rationale:** 核心功能完成后，提升用户体验和产品粘性
**Delivers:** 报考难度评估、岗位对比分析、一键匹配可报岗位、缓存策略优化、Prompt 模板迭代、数据版本管理
**Addresses:** 报考难度评估、岗位对比分析、一键匹配（FEATURES Nice to Have）
**Avoids:** 数据过期（PITFALL 10）、无缓存导致成本高

### Phase 4: 上线准备 + 运维
**Rationale:** 报名高峰期（10 月国考）是产品的"双十一"，必须提前做好容量规划
**Delivers:** 压力测试、降级方案（LLM 不可用时返回纯筛选结果）、CDN 配置、监控告警、上线审核提交
**Avoids:** 高峰期崩溃（PITFALL 8）

### Phase Ordering Rationale

- **Phase 0 必须最前：** 算法备案等资质申请周期可能 1-3 个月，必须与开发并行推进
- **Phase 1 先于 Phase 2：** 数据层是 AI 推荐的前置依赖，Excel 解析器和专业匹配必须先稳定
- **Phase 2 包含变现：** AI 推荐是付费核心，登录/支付功能与推荐功能紧密耦合
- **Phase 3 独立于 1-2：** 体验增强不阻塞核心功能，可在 MVP 验证后迭代
- **Phase 4 必须最后：** 需要完整功能才能做有意义的压测

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 2:** DeepSeek API 流式调用的微信小程序适配（enableChunked + SSE 解析细节需要实测验证）
- **Phase 2:** 微信支付接入流程（商户号申请、回调通知验签，需要实操验证）
- **Phase 4:** 压力测试方案（个人开发者的工具选择、测试场景设计）

Phases with standard patterns (skip research-phase):
- **Phase 1:** PostgreSQL + Drizzle CRUD 操作（成熟模式，文档充分）
- **Phase 1:** Taro 4 小程序页面开发（标准模式，Taro 文档完善）
- **Phase 3:** 缓存策略实现（通用模式，Redis/内存缓存文档充分）

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | MEDIUM-HIGH | 核心技术选型基于官方文档验证，版本号确认。Drizzle ORM 社区趋势判断（非官方数据）略降信心 |
| Features | MEDIUM | 基于竞品官网分析和行业通用知识，未做用户调研验证。竞品功能分析可能不完整 |
| Architecture | MEDIUM | 流式响应、分层匹配等模式基于微信小程序和 LLM 集成的通用实践，未在本项目中实测 |
| Pitfalls | MEDIUM | 核心陷阱基于领域逻辑推断，微信审核和 LLM 幻觉细节基于公开资料，具体到本项目需在各阶段验证 |

**Overall confidence:** MEDIUM-HIGH

技术栈和架构方案有较强的文档支撑，但以下领域需要在实施中验证：微信小程序 enableChunked 流式响应的实际兼容性、DeepSeek API 在高并发下的稳定性、以及微信审核对 AIGC 类小程序的具体要求。

### Gaps to Address

- **Excel 实际格式：** 未获取到实际的国考岗位表 Excel 文件进行解析验证。建议在 Phase 1 开始前获取 2-3 年的岗位表文件，确认格式差异
- **专业目录数据：** 未获取到教育部完整专业目录的结构化数据。建议在 Phase 1 开始前准备专业目录映射表的基础数据
- **微信审核细节：** AIGC 类小程序的具体审核要求（算法备案流程、所需材料）需要开发者自行向微信官方确认
- **用户需求验证：** Features 列表基于竞品分析推导，未做目标用户访谈。建议 Phase 1 完成后用 MVP 做小范围用户测试
- **DeepSeek API 性能：** 流式响应的首字延迟、并发限制等需要实测。建议 Phase 2 开始前做 API 性能基准测试

## Sources

### Primary (HIGH confidence)
- Taro 官方文档 (taro.jd.com) — Taro 4.x 版本信息、React 18 支持
- DeepSeek API 文档 (platform.deepseek.com) — API 定价、OpenAI 兼容接口
- Hono 官方文档 (hono.dev) — 框架特性、部署平台支持
- ExcelJS GitHub (github.com/exceljs/exceljs) — MIT 许可、xlsx 解析能力
- 微信小程序官方文档 (developers.weixin.qq.com) — wx.request、enableChunked、审核规范
- 粉笔教育 (fenbi.com) — 竞品功能分析
- 华图教育职位检索 (zw.huatu.com) — 竞品功能分析

### Secondary (MEDIUM confidence)
- Drizzle ORM (orm.drizzle.team) — TS ORM 对比（基于社区趋势判断）
- 中公教育 (eoffcn.com) — 竞品功能分析
- 微信云开发文档 — 云开发方案对比参考

### Tertiary (LOW confidence)
- 微信审核对 AIGC 类小程序的具体要求 — 需开发者实测验证
- 个人主体 vs 企业主体小程序的 AI 类目审核差异 — 需向微信官方确认

---
*Research completed: 2026-05-28*
*Ready for roadmap: yes*
