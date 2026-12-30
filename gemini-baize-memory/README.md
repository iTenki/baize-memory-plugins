# Baize Memory（白泽记忆）— Gemini

**Your memory, becoming a second you.**  
**所思皆沉淀，所言皆默契。**

Official Gemini extension for **Baize Memory** — a **Multi AI Memory layer** for individuals and teams powered by Streamable HTTP MCP (`https://baizememory.com/mcp`). Connect once to share your Memory Portrait, Instant Memory, Daily Memory, Knowledge Graph, Skills, Held Assets, and bi-temporal snapshots across AI tools.

**Languages / 多语言文档**：[简体中文](./docs/DETAIL.zh.md) · [繁體中文](./docs/DETAIL.zh-TW.md) · [English](./docs/DETAIL.en.md) · [日本語](./docs/DETAIL.ja.md) · [한국어](./docs/DETAIL.ko.md)

## Why Baize Memory

- **Multi AI Memory layer (Personal & Team)**: Partition personal context and shared project knowledge into isolated **Memory Spaces** with team privacy boundaries.
- **Clarity over silent overwrites (通晓条理，去伪存真)**: When new and old memories conflict, Baize shows both versions so you decide — never silently overwriting.
- **Experience distilled into Skills (所历皆沉淀，化为个人 Skill)**: Habits, rules, and preferences settle on schedule into reusable Skills across every connected AI.
- **Your memory data belongs to you**: We do not use your memories to train public models, sell them, or share them with other users. See our [Privacy Policy](https://baizememory.com/#/privacy) and [Terms](https://baizememory.com/#/terms).

## Installation & Setup

### Option 1: Gemini CLI Extension (Recommended from Release Zip)

1. Download `gemini-baize-memory.zip` from the `iTenki/baize-memory-plugins` Releases page (or from [baizememory.com/#/mcp](https://baizememory.com/#/mcp)).
2. Extract and install the extension:

```bash
unzip -o gemini-baize-memory.zip -d ./gemini-baize-memory-pkg
gemini extensions install --path=./gemini-baize-memory-pkg/gemini-baize-memory
```

3. Set your API key (`1 dedicated key = 1 slot`):

```bash
export BAIZE_API_KEY="baize_memory_your_key"
```

### Option 2: Direct Remote MCP in Gemini CLI

```bash
gemini mcp add --transport http baize https://baizememory.com/mcp --header "Authorization: Bearer $BAIZE_API_KEY"
```

### Option 3: Official Gemini Connected Apps (OAuth 2.1)

Configure `https://baizememory.com/mcp` with OAuth 2.1 inside Gemini's Connected Apps settings — no local extension install required.

## Available Tools (9 tools · 2 resources · 2 prompts)

| Tool | Purpose |
| :--- | :--- |
| `memory_index` | Lightweight master directory (counts, top `#id` handles, pending conflicts/strengthening). **Call first.** |
| `memory_search` | Unified recall across `auto`, `profile`, `knowledge`, `daily`, and `as_of` bi-temporal snapshots |
| `memory_get` | Fetch full text & provenance trace for `#id` handles (`kind: "portrait" | "instant"`) |
| `memory_write` | Save durable facts, preferences, or team decisions |
| `memory_forget` | Preview or forget outdated entries by ID or keyword (creates tombstone) |
| `skill` | List active Skills, read full Skill body, or view history (`list` / `get` / `history`) |
| `asset` | Query held assets index, detail, or change history (`index` / `get` / `changes`) |
| `space` | List, enter, or exit personal & team **Memory Spaces** (`list` / `enter` / `exit`) |
| `baize_manage` | Check settling schedule/status, resolve conflicts, answer strengthening, or read guide |

- **Resources**: `baize://index`, `baize://profile/core`
- **Prompts**: `baize_catchup`, `baize_review`

## Memory Spaces & Hooks

- Use `space({ action: "list" })` to inspect accessible personal and team Memory Spaces, and `space({ action: "enter", space: "<slug>" })` to switch session context.
- Optional hook override: set `BAIZE_SPACE=<slug>` in your environment so `BeforeAgent` / `AfterAgent` hooks target the same Memory Space.
- **No monthly Recall cap**: MCP calls and recalls are unlimited on all plans, subject only to anti-abuse rate limiting (`60 req/min` per key, `180 req/min` per account).

## Permissions & Credentials

- **Credential required**: `BAIZE_API_KEY` (`Authorization: Bearer ${BAIZE_API_KEY}`) for Gemini CLI, or OAuth 2.1 for Connected Apps.
- **No arbitrary local execution**: Connects strictly to `https://baizememory.com/mcp`; does not scan your local disk or store secrets inside the package.

## About & License

This extension is proprietary official software, not open-source. You may install and use the unmodified extension under your authorized Baize Memory account, including everyday work and internal business workflows. Impersonation, modification, resale, sublicensing, hosted white-labeling, and redistribution are prohibited without prior written permission. See [LICENSE](./LICENSE).

Contact: <contact@baizememory.com> · Website: [baizememory.com](https://baizememory.com)
