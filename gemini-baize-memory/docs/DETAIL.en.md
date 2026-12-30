# Baize Memory — Gemini

**Your memory, becoming a second you.**

Official Gemini extension for **Baize Memory** — a **Multi AI Memory layer** for individuals and teams powered by Streamable HTTP MCP (`https://baizememory.com/mcp`). Connect once so Gemini and your other AI tools share one private memory system with **Memory Spaces**, **Active Hooks**, Memory Portrait, Knowledge Graph, Skills, Held Assets, and bi-temporal snapshots.

## Core Capabilities

- **Memory Spaces (Personal & Team)**: Switch between personal memory and shared team project spaces with `space`, backed by read-only/frozen controls and team privacy boundaries.
- **Memory Portrait, Instant & Daily Memory**: Durable facts save immediately and settle automatically on your timezone schedule into multi-dimensional portraits and daily/weekly recaps.
- **Conflict Adjudication & Strengthening**: Contradictions surface side-by-side for you to resolve — never silently overwritten. Key volatile facts are surfaced for quick verification.
- **Knowledge Graph, Skills & Held Assets**: Automatically distills people/project/rule relations, reusable Skills, and an asset index for devices, domains, and subscriptions.
- **Bi-temporal Recall (`as_of`) & Active Hooks**: Query historical snapshots of what was valid at a past timestamp; `BeforeAgent` / `AfterAgent` hooks sync context automatically with noise and secret filtering.

## Consolidated MCP Surface (9 tools · 2 resources · 2 prompts)

`memory_index` · `memory_search` · `memory_get` · `memory_write` · `memory_forget` · `skill` · `asset` · `space` · `baize_manage`

- **Resources**: `baize://index`, `baize://profile/core`
- **Prompts**: `baize_catchup`, `baize_review`

## Installation & Setup

1. Download `gemini-baize-memory.zip` from `iTenki/baize-memory-plugins` Releases (or [baizememory.com/#/mcp](https://baizememory.com/#/mcp)).
2. Extract and install:

```bash
unzip -o gemini-baize-memory.zip -d ./gemini-baize-memory-pkg
gemini extensions install --path=./gemini-baize-memory-pkg/gemini-baize-memory
```

3. Set `export BAIZE_API_KEY="baize_memory_your_key"` (`1 dedicated key = 1 slot`; MCP calls and recalls have no monthly cap, only anti-abuse rate limits).
4. Or connect directly via `gemini mcp add --transport http baize https://baizememory.com/mcp --header "Authorization: Bearer $BAIZE_API_KEY"`, or via OAuth 2.1 in Gemini Connected Apps.

## Privacy & License

Your memories belong to you. We do not use them to train public models, sell them, or share them with other users. See our [Privacy Policy](https://baizememory.com/#/privacy) and [Terms](https://baizememory.com/#/terms).

This extension is proprietary official software, not open-source. You may install and use the unmodified extension under your authorized Baize Memory account, including everyday work and internal business workflows. Impersonation, modification, resale, hosted white-labeling, and redistribution are prohibited without prior written permission. See `LICENSE`.

Contact: <contact@baizememory.com> · Website: [baizememory.com](https://baizememory.com)
