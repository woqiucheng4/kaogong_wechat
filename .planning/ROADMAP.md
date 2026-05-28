# Roadmap: 考公 AI 选岗助手

## Overview

从零构建一个面向考公考生的 AI 选岗微信小程序。项目分 8 个阶段推进：先完成合规前置准备（Phase 0），再依次搭建数据层、筛选功能、数据分析、用户系统、AI 推荐、变现体系、平台交付，最后完成上线准备。每个阶段交付一个完整可验证的能力，依赖链清晰：数据层是一切的地基，筛选功能让产品可用，AI 推荐是核心差异化，变现让项目可持续。

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [ ] **Phase 0: Prerequisites** - 合规资质、法律文本、技术验证等阻塞项
- [ ] **Phase 1: Data Layer Foundation** - Excel 解析器、PostgreSQL 岗位表、专业目录映射
- [ ] **Phase 2: Position Filtering** - 多条件筛选、岗位详情、前端页面
- [ ] **Phase 3: Data Analytics** - 历年竞争比、进面分数线展示
- [ ] **Phase 4: User System** - 微信登录、查询历史、收藏、分析记录
- [ ] **Phase 5: AI Recommendations** - DeepSeek 集成、AI 推荐、多轮对话、流式响应
- [ ] **Phase 6: Monetization & Payment** - 深度分析付费、微信支付、iOS 适配
- [ ] **Phase 7: Platform & Polish** - 小程序打包、流式渲染、体验优化
- [ ] **Phase 8: Launch & Operations** - 压测、降级方案、监控、审核提交

## Phase Details

### Phase 0: Prerequisites
**Goal**: 所有上线阻塞项就绪，技术可行性验证完成
**Mode:** mvp
**Depends on**: Nothing (first phase)
**Requirements**: (无 v1 需求 — 运营前置准备)
**Success Criteria** (what must be TRUE):
  1. 企业主体微信小程序注册完成，获得 AppID
  2. 算法备案编号已获取（AIGC 类小程序审核要求）
  3. 用户协议、隐私政策、免责声明文档就绪
  4. Taro 4 + Hono + PostgreSQL 技术栈跑通 hello world（小程序能调通后端 API）
  5. DeepSeek API 流式调用在小程序端验证可行（enableChunked + SSE 解析）
**Plans**: 2 plans

Plans:
- [ ] 00-01-PLAN.md — 合规资质申请 + 法律文本准备（企业注册、算法备案、用户协议/隐私政策/免责声明）
- [ ] 00-02-PLAN.md — 技术栈验证（Taro 4 + Hono + PostgreSQL + DeepSeek 流式调用完整链路）

### Phase 1: Data Layer Foundation
**Goal**: 国考岗位数据可解析入库，专业目录结构化可用
**Mode:** mvp
**Depends on**: Phase 0
**Requirements**: DATA-01, DATA-02, DATA-03, DATA-04
**Success Criteria** (what must be TRUE):
  1. 系统能解析国考官方 Excel 岗位表并将数据结构化存入 PostgreSQL
  2. 系统存储近 3 年岗位数据，可按年份查询
  3. 教育部专业目录层级结构（学科门类→一级学科→二级学科）已导入数据库
  4. Excel 解析器能处理列名顺序变化和合并单元格等格式差异（用 3 年数据做回归测试）
**Plans**: TBD

Plans:
- [ ] 01-01: TBD
- [ ] 01-02: TBD
- [ ] 01-03: TBD

### Phase 2: Position Filtering
**Goal**: 用户可以按多种条件筛选岗位并查看详情
**Mode:** mvp
**Depends on**: Phase 1
**Requirements**: FILT-01, FILT-02, FILT-03, FILT-04, FILT-05, FILT-06
**Success Criteria** (what must be TRUE):
  1. 用户可以按学历要求筛选岗位
  2. 用户可以按专业要求筛选岗位（支持大类匹配，基于专业目录映射表）
  3. 用户可以按意向地区筛选岗位
  4. 用户可以按政治面貌筛选岗位
  5. 用户可以组合多个条件同时筛选，结果实时更新
  6. 系统展示岗位详情（招录部门、招录人数、工作地点、专业要求等）
**Plans**: TBD

Plans:
- [ ] 02-01: TBD
- [ ] 02-02: TBD
- [ ] 02-03: TBD

### Phase 3: Data Analytics
**Goal**: 用户可以查看岗位历年竞争数据辅助决策
**Mode:** mvp
**Depends on**: Phase 1
**Requirements**: DATA-05, DATA-06
**Success Criteria** (what must be TRUE):
  1. 系统展示岗位历年竞争比（报名人数/招录人数），数据来自数据库
  2. 系统展示岗位历年进面分数线，数据来自数据库
**Plans**: TBD

Plans:
- [ ] 03-01: TBD
- [ ] 03-02: TBD

### Phase 4: User System
**Goal**: 用户可以通过微信登录并保存个人数据
**Mode:** mvp
**Depends on**: Phase 1
**Requirements**: USER-01, USER-02, USER-03, USER-04
**Success Criteria** (what must be TRUE):
  1. 用户可以通过微信授权一键登录，无需注册
  2. 系统保存用户的查询历史，用户可查看
  3. 用户可以收藏感兴趣的岗位并在收藏列表查看
  4. 用户可以查看自己的历史分析记录
**Plans**: TBD

Plans:
- [ ] 04-01: TBD
- [ ] 04-02: TBD

### Phase 5: AI Recommendations
**Goal**: AI 基于真实数据为用户推荐岗位并给出分析理由
**Mode:** mvp
**Depends on**: Phase 2, Phase 3, Phase 4
**Requirements**: AI-01, AI-02, AI-04, AI-05
**Success Criteria** (what must be TRUE):
  1. 用户输入个人条件后，系统匹配可报岗位列表
  2. AI 给出岗位推荐理由和分析（基于竞争比、分数线、匹配度）
  3. AI 分析基于真实数据检索，不编造竞争比或分数线（先筛后推架构，后处理校验）
  4. 支持多轮对话选岗，AI 可以追问用户偏好并调整推荐
  5. AI 推荐结果以流式打字机效果展示
**Plans**: TBD

Plans:
- [ ] 05-01: TBD
- [ ] 05-02: TBD
- [ ] 05-03: TBD

### Phase 6: Monetization & Payment
**Goal**: 深度 AI 分析作为付费功能可盈利，iOS 用户有合规支付路径
**Mode:** mvp
**Depends on**: Phase 5
**Requirements**: AI-03, PAY-01, PAY-02, PAY-03
**Success Criteria** (what must be TRUE):
  1. 基础岗位筛选功能免费可用（不登录也能用）
  2. 深度 AI 分析功能（DeepSeek Reasoner）标记为付费，免费用户可见入口但点击后提示付费
  3. 用户可以通过微信支付购买深度分析次数或订阅
  4. iOS 端隐藏支付入口或引导至其他端完成支付（遵守 Apple 虚拟支付规则）
**Plans**: TBD

Plans:
- [ ] 06-01: TBD
- [ ] 06-02: TBD

### Phase 7: Platform & Polish
**Goal**: 微信小程序端体验流畅，流式响应和整体交互打磨完成
**Mode:** mvp
**Depends on**: Phase 6
**Requirements**: PLAT-01, PLAT-02
**Success Criteria** (what must be TRUE):
  1. 应用以微信小程序形式发布，用户可通过搜索或扫码打开
  2. LLM 流式响应在小程序端以打字机效果展示，无卡顿
  3. 整体 UI 交互流畅，页面加载在 2 秒以内
**Plans**: TBD

Plans:
- [ ] 07-01: TBD
- [ ] 07-02: TBD

### Phase 8: Launch & Operations
**Goal**: 系统具备生产环境上线能力，通过微信审核
**Mode:** mvp
**Depends on**: Phase 7
**Requirements**: (无 v1 需求 — 运营就绪)
**Success Criteria** (what must be TRUE):
  1. 压力测试通过，系统在预期并发下不崩溃
  2. LLM 服务降级方案就绪（不可用时返回纯筛选结果）
  3. 监控告警配置完成，异常可及时发现
  4. 小程序提交微信 AIGC 类目审核并通过
**Plans**: TBD

Plans:
- [ ] 08-01: TBD
- [ ] 08-02: TBD

## Progress

**Execution Order:**
Phases execute in numeric order: 0 → 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 0. Prerequisites | 0/2 | Planning complete | - |
| 1. Data Layer Foundation | 0/3 | Not started | - |
| 2. Position Filtering | 0/3 | Not started | - |
| 3. Data Analytics | 0/2 | Not started | - |
| 4. User System | 0/2 | Not started | - |
| 5. AI Recommendations | 0/3 | Not started | - |
| 6. Monetization & Payment | 0/2 | Not started | - |
| 7. Platform & Polish | 0/2 | Not started | - |
| 8. Launch & Operations | 0/2 | Not started | - |
