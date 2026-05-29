---
phase: 0
slug: prerequisites
status: draft
nyquist_compliant: true
wave_0_complete: true
created: 2026-05-28
---

# Phase 0 — Validation Strategy

> Phase 0 为运营前置准备阶段，无 v1 需求映射。验证基于 ROADMAP.md 中的 5 项成功标准。

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | 无（Phase 0 为技术验证，使用 curl + grep 验证） |
| **Config file** | none — 现有基础设施已覆盖 |
| **Quick run command** | `curl -s http://localhost:3000/api/health` |
| **Full suite command** | `docker compose up -d && pnpm install && pnpm dev` |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Run `curl -s http://localhost:3000/api/health`
- **After every plan wave:** Run full stack verification (Docker + API + Taro)
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 00-01-01 | 01 | 1 | — (SC-1) | — | N/A | manual | `test -f docs/合规检查清单.md && grep -q "AppID" docs/合规检查清单.md` | ✅ | ⬜ pending |
| 00-01-02 | 01 | 1 | — (SC-2) | — | N/A | manual | `grep -q "算法备案" docs/合规检查清单.md` | ✅ | ⬜ pending |
| 00-01-03 | 01 | 1 | — (SC-3) | — | N/A | unit | `test -f docs/用户协议.md && test -f docs/隐私政策.md && test -f docs/免责声明.md` | ✅ | ⬜ pending |
| 00-02-01 | 02 | 1 | — (SC-4) | — | N/A | unit | `curl -s http://localhost:3000/api/health \| grep -q "ok"` | ✅ | ⬜ pending |
| 00-02-02 | 02 | 1 | — (SC-4,5) | — | N/A | unit | `grep -q "streamChat" backend/src/services/deepseek.ts && grep -q "streamText" backend/src/routes/chat.ts` | ✅ | ⬜ pending |
| 00-02-03 | 02 | 1 | — (SC-5) | — | N/A | unit | `test -f frontend/src/services/chat.ts && grep -q "enableChunked" frontend/src/services/chat.ts` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

**SC = Success Criteria (from ROADMAP.md)**

---

## Wave 0 Requirements

- Existing infrastructure covers all phase requirements. No Wave 0 stubs needed.
- Phase 0 is the first phase; no prior phase test infrastructure to reuse.

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| 企业主体注册完成 | SC-1 | 需要工商注册流程，非技术操作 | 检查营业执照和微信小程序 AppID |
| 算法备案申请 | SC-2 | 需要网信办审批，非技术操作 | 检查备案编号或申请回执 |
| enableChunked 实际可用性 | SC-5 | 需要在微信开发者工具中实测 | 在微信开发者工具中运行小程序，观察 SSE 数据是否正常接收 |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 30s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
