# Requirements: 考公 AI 选岗助手

**Defined:** 2026-05-28
**Core Value:** 用 AI 消除考公选岗的信息差——让每个考生都能像有内部信息一样，找到最适合自己的岗位。

## v1 Requirements

### 数据层

- [ ] **DATA-01**: 系统可以解析国考官方 Excel 岗位表并结构化入库
- [ ] **DATA-02**: 系统支持历年岗位数据的存储和查询（至少近 3 年）
- [ ] **DATA-03**: 系统可以导入教育部专业目录的层级结构数据（学科门类→一级学科→二级学科）
- [ ] **DATA-04**: Excel 解析器能处理列名顺序变化和合并单元格等格式差异

### 职位筛选

- [ ] **FILT-01**: 用户可以按学历要求筛选岗位
- [ ] **FILT-02**: 用户可以按专业要求筛选岗位（支持大类匹配）
- [ ] **FILT-03**: 用户可以按意向地区筛选岗位
- [ ] **FILT-04**: 用户可以按政治面貌筛选岗位
- [ ] **FILT-05**: 用户可以组合多个条件同时筛选
- [ ] **FILT-06**: 系统展示岗位详情（招录部门、招录人数、工作地点等）

### 数据分析

- [ ] **DATA-05**: 系统展示岗位历年竞争比（报名人数/招录人数）
- [ ] **DATA-06**: 系统展示岗位历年进面分数线

### AI 推荐

- [ ] **AI-01**: 用户可以输入个人条件（学历、专业、年龄、意向地区），系统匹配可报岗位
- [ ] **AI-02**: AI 给出岗位推荐理由和分析（基于竞争比、分数线、匹配度等）
- [ ] **AI-03**: 支持深度 AI 分析功能（使用 DeepSeek Reasoner），作为付费功能
- [ ] **AI-04**: 支持多轮对话选岗，AI 可以追问用户偏好并调整推荐
- [ ] **AI-05**: AI 分析基于真实数据检索，不编造竞争比或分数线（先筛后推架构）

### 用户系统

- [ ] **USER-01**: 用户可以通过微信授权登录，无需注册
- [ ] **USER-02**: 系统保存用户的查询历史
- [ ] **USER-03**: 用户可以收藏感兴趣的岗位
- [ ] **USER-04**: 用户可以查看自己的历史分析记录

### 变现

- [ ] **PAY-01**: 基础岗位筛选功能免费使用
- [ ] **PAY-02**: 深度 AI 分析功能付费解锁
- [ ] **PAY-03**: 接入微信支付，用户可以购买深度分析次数或订阅

### 平台

- [ ] **PLAT-01**: 以微信小程序形式提供服务
- [ ] **PLAT-02**: 小程序支持 LLM 流式响应展示（打字机效果）

## v2 Requirements

### 省考扩展

- **PROV-01**: 支持各省省考岗位表的导入和查询
- **PROV-02**: 支持按省份筛选岗位
- **PROV-03**: 省考数据支持与国考相同的分析功能

### 体验增强

- **ENHN-01**: 岗位对比功能（多个岗位横向对比）
- **ENHN-02**: 岗位难度评估（综合竞争比、分数线、招录比给出难度等级）
- **ENHN-03**: 个性化学习建议（基于选岗结果推荐备考方向）

## Out of Scope

| Feature | Reason |
|---------|--------|
| 题库/刷题功能 | 不与粉笔、华图正面竞争，聚焦选岗 |
| 资讯/新闻推送 | 信息聚合不是核心价值 |
| 社区/经验分享 | 轻资产阶段不做 UGC 平台 |
| 线下服务 | 纯线上工具 |
| 多语言支持 | 考公市场为中文用户 |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| DATA-01 | Pending | Pending |
| DATA-02 | Pending | Pending |
| DATA-03 | Pending | Pending |
| DATA-04 | Pending | Pending |
| FILT-01 | Pending | Pending |
| FILT-02 | Pending | Pending |
| FILT-03 | Pending | Pending |
| FILT-04 | Pending | Pending |
| FILT-05 | Pending | Pending |
| FILT-06 | Pending | Pending |
| DATA-05 | Pending | Pending |
| DATA-06 | Pending | Pending |
| AI-01 | Pending | Pending |
| AI-02 | Pending | Pending |
| AI-03 | Pending | Pending |
| AI-04 | Pending | Pending |
| AI-05 | Pending | Pending |
| USER-01 | Pending | Pending |
| USER-02 | Pending | Pending |
| USER-03 | Pending | Pending |
| USER-04 | Pending | Pending |
| PAY-01 | Pending | Pending |
| PAY-02 | Pending | Pending |
| PAY-03 | Pending | Pending |
| PLAT-01 | Pending | Pending |
| PLAT-02 | Pending | Pending |

**Coverage:**
- v1 requirements: 26 total
- Mapped to phases: 0
- Unmapped: 26 ⚠️

---
*Requirements defined: 2026-05-28*
*Last updated: 2026-05-28 after initial definition*
