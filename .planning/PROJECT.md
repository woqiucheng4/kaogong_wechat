# 考公 AI 选岗助手

## What This Is

面向考公考编人群的 AI 智能选岗分析工具，以微信小程序形式提供服务。用户输入学历、专业、年龄、意向地区等条件，AI 基于历年官方岗位表数据，匹配可报岗位并给出竞争分析、分数线参考和个性化推荐。

只做选岗这一个功能，做到极致。不做题库、不做资讯、不做社区。

## Core Value

用 AI 消除考公选岗的信息差——让每个考生都能像有内部信息一样，找到最适合自己的岗位。

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] 用户可以输入个人条件（学历、专业、年龄、意向地区）
- [ ] 系统基于历年国考岗位表匹配用户可报岗位
- [ ] 系统展示岗位历年竞争比和进面分数线
- [ ] AI 给出岗位推荐及推荐理由
- [ ] 微信小程序端可用
- [ ] 基础匹配功能免费使用
- [ ] 深度 AI 分析功能付费解锁

### Out of Scope

- 题库/刷题功能 — 不与粉笔、华图正面竞争，聚焦选岗
- 资讯/新闻推送 — 信息聚合不是核心价值
- 社区/经验分享 — 轻资产阶段不做 UGC 平台
- 省考数据 — 先用国考验证产品，省考作为后续扩展
- 线下服务 — 纯线上工具

## Context

### 市场背景

- 每年数百万人参加国考/省考，考公市场持续火热
- 信息差是真实痛点：很多考生不知道自己条件能报哪些岗位，盲目报考
- 现有竞品（粉笔、华图、中公）的选岗功能主要是简单筛选，AI 分析能力不足

### 数据来源

- 国考岗位表每年 10 月发布，官方公开 Excel 文件
- 包含岗位代码、招录部门、专业要求、学历、工作年限、招录人数、地区等字段
- 历年数据逐步积累，不需要爬取，直接下载公开文件

### 技术选型

- **平台**：微信小程序（轻量、获客成本低、微信生态适合考公人群传播）
- **AI**：大模型驱动（追求最佳体验）
- **数据**：解析官方 Excel → 结构化入库 → AI 检索与分析

## Constraints

- **数据**：依赖官方公开的 Excel 岗位表，格式可能逐年变化
- **平台**：微信小程序技术限制（包体大小、API 调用限制）
- **规模**：个人开发者，优先 MVP 验证
- **合规**：不爬取竞争对手数据，仅使用官方公开数据

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| 聚焦选岗，不做全链路 | 个人开发者无法与粉笔华图全面竞争 | — Pending |
| 微信小程序而非 App | 轻量获客，考公人群微信使用频率高 | — Pending |
| 大模型驱动而非规则匹配 | 追求最佳用户体验，差异化竞争 | — Pending |
| 先国考后省考 | 降低初始复杂度，验证产品后再扩展 | — Pending |
| 官方 Excel 而非爬取 | 合规、稳定、无法律风险 | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-05-28 after initialization*
