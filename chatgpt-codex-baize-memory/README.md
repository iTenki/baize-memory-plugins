# Baize Memory（白泽记忆）— ChatGPT & Codex

**Your memory, settled — so every agent knows you like you do.**  
**所思皆沉淀，所言皆默契。**

Your memory across every agent powered by **Baize Memory MCP** (`https://baizememory.com/mcp`). Connect once to share your Memory Portrait, Daily Memory, Knowledge Base, and active Skills across ChatGPT, Codex, and every AI tool you use.

**Languages / 多语言文档**：[简体中文](./README.zh.md) · [简体中文详情](./docs/DETAIL.zh.md) · [繁體中文](./docs/DETAIL.zh-TW.md) · [English](./docs/DETAIL.en.md) · [日本語](./docs/DETAIL.ja.md) · [한국어](./docs/DETAIL.ko.md)

## Why Baize Memory

- **Clarity over silent overwrites (通晓条理，去伪存真)**: When new and old memories conflict, Baize never silently overwrites them — you decide which version is right.
- **Experience distilled into Skills (所历皆沉淀，化为个人 Skill)**: Your habits, rules, and preferences settle on schedule into reusable Skills across every connected AI.
- **Your memory data belongs to you (记忆数据所有权归属用户本人)**: We do not use your memories to train public models, sell them, or share them with other users; they are processed solely to provide the service under our [Privacy Policy](https://baizememory.com/#/privacy) and [Terms](https://baizememory.com/#/terms). Settled memories can be exported, edited, or deleted anytime; analytical data such as Memory Portrait and Memory Graph is not exportable and is permanently destroyed upon deletion or account closure.

## Package Contents

- `plugin.json`: OpenAI Plugin manifest (5-language metadata, links, MCP endpoint, `skills/baize-memory`).
- `.mcp.json`: Remote HTTPS Streamable HTTP MCP server (`https://baizememory.com/mcp`).
- `icon.png`: Official 512×512 PNG logo.
- `skills/baize-memory/`: Usage skill bundle for ChatGPT & Codex.
- `docs/DETAIL.{zh,zh-TW,en,ja,ko}.md`: Full product guide in 5 languages.
- `REVIEW-CHECKLIST.md`: Portal submission checklist and reviewer test cases.

## Memory Spaces (Personal & Team) & Consolidated MCP Surface

- **9 Tools · 2 Resources · 2 Prompts**: `memory_index` (call first), `memory_search`, `memory_get`, `memory_write` (`saved` / `deduplicated` / `quarantined` / `rejected_noise` / `rejected_secret`), `memory_forget`, `skill`, `asset`, `space` (`list` / `enter` / `exit`), `baize_manage`; resources `baize://index`, `baize://profile/core`; prompts `baize_catchup`, `baize_review`.
- **Memory Spaces (记忆空间)**: List personal and team Memory Spaces with `space({ action: "list" })`, switch via `space({ action: "enter", space: "<slug>" })`, or set `BAIZE_SPACE=<slug>` (or `selectedSpace` in `~/.dsh/baize-memory-config.json`) for lifecycle hooks. Team Memory Spaces enforce read-only/frozen/locked rules and a team privacy firewall.

## Everyday Examples

No commands to memorize — just talk naturally:

- "Check my Baize Memory status and next settling time."
- "Recall what I've been working on recently and my preferences."
- "Remember that I prefer concise, direct answers with clear summaries."
- "Check my knowledge base for notes on this project."
- "This old detail changed — update it / forget the outdated note."
- "Show any pending memory strengthening questions or conflicts."

## Recall Limits & Privacy

- **Recall policy**: MCP Recalls are **unlimited on all plans** (no monthly cap), and writing new memories (`memory_write`) is likewise never blocked by a monthly quota (anti-abuse rate limits apply: 60 req/min per key, 180 req/min per account).
- **Privacy & control**: Data is strictly isolated per user account and can be reviewed, exported, or deleted anytime at [baizememory.com](https://baizememory.com).
- **Links**: [Overview](https://baizememory.com/#/) · [Memory Connect](https://baizememory.com/#/mcp) · [Plans](https://baizememory.com/#/plans) · [Privacy](https://baizememory.com/#/privacy) · [Terms](https://baizememory.com/#/terms)

## Why I Built Baize Memory

Baize Memory didn't start as a product. I built it because I kept losing context every time I switched AI tools, and friends around me kept running into the same frustration.

Hope it gives you a more consistent experience across every AI you use. If you run into issues or have ideas to make it better, feel free to reach out: contact@baizememory.com

## License

Proprietary — official Baize Memory plugin. You may install and use the unmodified plugin solely to connect your AI tools to the Baize Memory service under your own account. Impersonating Baize Memory or presenting any copy as official, commercial use, and copying or redistribution are prohibited. See [LICENSE](./LICENSE) for the full terms.

## Lifecycle Hooks (Codex)

`hooks/hooks.json` wires `SessionStart` (`memory_index`), `UserPromptSubmit`
(`memory_search` + stash), and `Stop` (filtered `memory_write`,
`source=hook:codex`). Notes:

- Codex requires a one-time trust review: run `/hooks` in Codex and trust
  the Baize hooks, otherwise they are silently skipped. Any change to the
  hook command requires re-trusting.
- The MCP server uses OAuth, but hook processes cannot read Codex's OAuth
  token. Hooks authenticate with `BAIZE_API_KEY` (environment variable) or
  the non-plaintext local store at `~/.dsh/baize-memory-config.json` (OS keychain first — macOS Keychain / Linux Secret Service / Windows DPAPI — otherwise machine-bound AES-256-GCM ciphertext; the file never contains the plaintext key). Set `BAIZE_API_KEY` once and the hook persists it into that store, after which the env var can be removed. Legacy plaintext config files are migrated and deleted automatically.
- `Stop` payloads carry no user text, so capture reads the last user
  message from `transcript_path`, then the prompt stashed at
  `UserPromptSubmit`, then `last_assistant_message`.
