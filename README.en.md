# Baize Memory Plugins

[English](README.en.md) · [简体中文](README.md)

**Your memory, becoming a second you.**

Official client plugins for **Baize Memory** — a **Multi AI Memory layer** for individuals and teams. Connect once to share one private memory system across your AI tools: **Memory Portrait, Instant Memory, Daily Memory, Knowledge Graph, Skills, Held Assets, and bi-temporal snapshots**, organized by personal and team **Memory Spaces**.

> Note: The standalone DeepSeek Harness repository for `dsh-market` remains at `iTenki/dsh-baize-memory`. The public MCP directory repository is `iTenki/baize-memory-mcp`.

## Supported Packages (GitHub Releases)

Every release ships the same `<platform>-baize-memory.zip` archives served by [baizememory.com](https://baizememory.com):

| Platform | Folder / Archive | Mode |
| :--- | :--- | :--- |
| Gemini CLI / Connected Apps | `gemini-baize-memory` / `gemini-baize-memory.zip` | Remote MCP + Hooks |
| Claude Code | `claude-code-baize-memory` / `claude-code-baize-memory.zip` | Remote MCP + Hooks |
| ChatGPT / Codex | `chatgpt-codex-baize-memory` / `chatgpt-codex-baize-memory.zip` | Remote MCP + Hooks |
| WorkBuddy | `workbuddy-baize-memory` / `workbuddy-baize-memory.zip` | Remote MCP + Hooks |
| Qoder | `qoder-baize-memory` / `qoder-baize-memory.zip` | Remote MCP + Hooks |
| Cursor | `cursor-baize-memory` / `cursor-baize-memory.zip` | Remote MCP + Hooks |
| Windsurf | `windsurf-baize-memory` / `windsurf-baize-memory.zip` | Remote MCP + Hooks |
| Antigravity | `antigravity-baize-memory` / `antigravity-baize-memory.zip` | Remote MCP + Hooks |
| DeepSeek Harness | `iTenki/dsh-baize-memory` | Standalone repo / DSH Market |

## Core Capabilities

- **Multi AI Memory layer (Personal & Team)**: Partition personal context and shared project knowledge into isolated **Memory Spaces** with team privacy boundaries.
- **Memory Portrait, Instant & Daily Memory**: Real-time writes that automatically deduplicate and settle on your timezone schedule into portraits and daily/weekly recaps.
- **Conflict Adjudication & Strengthening**: Contradictions are shown side-by-side for you to decide — never silently overwritten. Key volatile facts surface for quick verification.
- **Knowledge Graph, Skills & Held Assets**: Distill people, projects, and rules into structured knowledge, reusable Skills, and an asset index for devices, domains, and subscriptions.
- **Bi-temporal Recall (`as_of`)**: Query historical snapshots of what was valid at a past timestamp via `memory_search`.
- **Automatic memory**: Supported CLI/desktop hosts bring in relevant memories when a session starts and save important details when it ends, with secrets and other sensitive information filtered out.

## Consolidated MCP Surface (9 tools · 2 resources · 2 prompts)

`memory_index` · `memory_search` · `memory_get` · `memory_write` · `memory_forget` · `skill` · `asset` · `space` · `baize_manage`

- **Resources**: `baize://index`, `baize://profile/core`
- **Prompts**: `baize_catchup`, `baize_review`

## Quick Start

1. Sign in at [baizememory.com/#/mcp](https://baizememory.com/#/mcp) and create a dedicated API key (`1 dedicated key = 1 slot`; MCP calls and recalls have no monthly cap, only anti-abuse rate limits).
2. Download the matching `<platform>-baize-memory.zip` from this repository's Releases (or the Connect page) and follow that platform folder's `README.md`.
3. Ask your AI to run `memory_index` or `baize_manage({ action: "status" })` to verify the connection.

## Privacy & Data Ownership

Your memories belong to you. We do not use them to train public models, sell them, or share them with other users. Each account is strictly isolated and accessible only through your authorized API key or OAuth connector. See our [Privacy Policy](https://baizememory.com/#/privacy) and [Terms](https://baizememory.com/#/terms).

## License

All plugins in this repository are proprietary official software, not open-source. You may install and use unmodified plugins under your authorized Baize Memory account, including everyday work and internal business workflows. Impersonation, resale, hosted white-labeling, modification, and redistribution are prohibited without prior written permission. See [LICENSE](./LICENSE).

Contact: <contact@baizememory.com> · Website: [baizememory.com](https://baizememory.com)
