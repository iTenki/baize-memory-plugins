---
name: baize-memory
description: Your memory across every agent across personal and team Memory Spaces (记忆空间). Check memory_index first, search & retrieve memories, manage Skills/assets/spaces, and save durable facts via Baize Memory MCP.
---

# Baize Memory (白泽记忆) — Qoder Plugin

## Consolidated MCP Surface (9 Tools · 2 Resources · 2 Prompts)

### Tools
1. `memory_index({ space? })` — Lightweight master directory (~1–1.5K chars): counts per category, top `#id` handles, pending conflicts/strengthening counts, and recommended next tool. **Always call this first** before deep searches.
2. `memory_search({ query?, scope?, detail?, date?, days?, as_of?, mode?, limit?, max_chars?, space? })` — Unified recall across `auto` (hybrid), `instant` (unsettled instant memories only), `profile` (Memory Portrait), `knowledge` (Knowledge Base & multi-hop graph, Plus+), `daily` (Daily Memory & open loops), and `as_of` (bi-temporal historical snapshot).
3. `memory_get({ kind: "portrait" | "instant", id?, ids?, space? })` — Fetch full text and provenance trace for specific `#id` handles returned by `memory_index` or `memory_search`.
4. `memory_write({ text, source?, space? })` — Save durable facts, preferences, working rules, or project decisions into Instant Memory. Returns structured status: `saved`, `deduplicated`, `quarantined` (team privacy firewall), `rejected_noise`, or `rejected_secret`.
5. `memory_forget({ id?, keyword?, kind?, confirm?, limit?, space? })` — Preview or forget outdated/incorrect memories by ID or keyword (keyword deletion previews first and requires `confirm: true`; creates a tombstone to prevent automatic re-saving).
6. `skill({ action: "list" | "get" | "history", id?, scope?, limit?, space? })` — List active Skills, load full Skill body, or inspect Skill version history.
7. `asset({ action: "index" | "get" | "changes", id?, assetId?, category?, status?, limit?, space? })` — Query indexed held assets, full asset details, or change history.
8. `space({ action: "list" | "enter" | "exit", space? })` — List accessible personal and team **Memory Spaces (记忆空间)**, enter a space for the current MCP session, or exit back to the key-bound/default space.
9. `baize_manage({ action: "status" | "resolve_conflict" | "answer_strengthen" | "guide", ... })` — Check plan/settling schedule/quota status, resolve pending conflicts, answer strengthening questions, or read product guidance.

### Resources & Prompts
- **Resources**: `baize://index` (master directory index), `baize://profile/core` (core Memory Portrait).
- **Prompts**: `baize_catchup` (catch up from latest Daily Memory & open loops), `baize_review` (review pending conflicts & strengthening questions).

## Memory Spaces (记忆空间 — Personal & Team)
- Use **Memory Space** (en) / **记忆空间** (zh-CN) / **記憶空間** (zh-TW) consistently.
- Call `space({ action: "list" })` to inspect accessible personal and team Memory Spaces (`kind: "personal" | "team"`), roles, and lock/freeze status.
- Call `space({ action: "enter", space: "<slug>" })` to switch the current MCP session into a Memory Space, or pass `space: "<slug>"` on individual tool calls. Call `space({ action: "exit" })` to return to default.
- **Landing priority**: locked/pinned API key > explicit `space` parameter > entered session space > unlocked key-bound space > `default` (no automatic routing).
- **Team Memory Space rules (`kind === "team"`)**:
  - Respect read-only, frozen, or locked-key constraints without retrying rejected writes.
  - **Privacy & Secret Firewall**: Never write personal private details (family, health, personal finances), credentials/API keys, or raw customer PII into a team Memory Space. Focus on confirmed team decisions, SOPs/Skills, architecture norms, and project knowledge.
  - If `memory_write` returns `quarantined`, `rejected_secret`, or `rejected_noise`, explain the reason clearly to the user and do not bypass or re-submit secrets.
  - Team Skills start as `candidate` pending admin review; conflicting team norms preserve both versions for conflict review.

## Lifecycle Hooks & Stability Guidelines
- Set `BAIZE_SPACE=<slug>` (or `selectedSpace` in `~/.dsh/baize-memory-config.json`) so host lifecycle hooks target the same Memory Space.
- **Index-first retrieval**: Call `memory_index` first; expand only needed entries via `memory_search` / `memory_get`.
- **Rate limits**: MCP recalls and writes have no monthly cap; default anti-abuse limits are 60 req/min per key and 180 req/min per account. Stop immediately on HTTP `429` / `cooldown` or `401` — never retry-loop.
- **Official Links**: [Overview](https://baizememory.com/#/) · [API Keys](https://baizememory.com/#/mcp) · [Instant Memory](https://baizememory.com/#/instant) · [Strengthening](https://baizememory.com/#/strengthen) · [Conflicts](https://baizememory.com/#/conflicts) · [Knowledge & Skills](https://baizememory.com/#/knowledge) · [Team Console](https://baizememory.com/#/team-console) · [Plans](https://baizememory.com/#/plans)
