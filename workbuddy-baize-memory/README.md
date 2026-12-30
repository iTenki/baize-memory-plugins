# Baize Memory（白泽记忆）— WorkBuddy (International)

**Your memory, becoming a second you.**  
**所思皆沉淀，所言皆默契。**

Your memory across every agent powered by **Baize Memory MCP** (`https://baizememory.com/mcp`). Connect once in WorkBuddy to share your Memory Portrait, Daily Memory, Knowledge Base, and active Skills across every AI tool you use.

**Languages / 多语言文档**：[简体中文](./README.zh.md) · [简体中文详情](./docs/DETAIL.zh.md) · [繁體中文](./docs/DETAIL.zh-TW.md) · [English](./docs/DETAIL.en.md) · [日本語](./docs/DETAIL.ja.md) · [한국어](./docs/DETAIL.ko.md)

## Why Baize Memory

- **Clarity over silent overwrites (通晓条理，去伪存真)**: When new and old memories conflict, Baize never silently overwrites them — you decide which version is right.
- **Experience distilled into Skills (所历皆沉淀，化为个人 Skill)**: Your habits, rules, and preferences settle on schedule into reusable Skills across every connected AI.
- **Your memory data belongs to you (记忆数据所有权归属用户本人)**: We do not use your memories to train public models, sell them, or share them with other users; they are processed solely to provide the service under our [Privacy Policy](https://baizememory.com/#/privacy) and [Terms](https://baizememory.com/#/terms). Settled memories can be exported, edited, or deleted anytime; analytical data such as Memory Portrait and Memory Graph is not exportable and is permanently destroyed upon deletion or account closure.

## Setup (Custom Connector or Marketplace)

1. Sign in at [baizememory.com/#/mcp](https://baizememory.com/#/mcp) and create a dedicated API key (`baize_memory_...`, 1 key = 1 slot).
2. In **WorkBuddy** (`workbuddy.ai`), go to **Connectors → Custom Connector** (or install from the Connector Marketplace once published).
3. Set transport to **Streamable HTTP**, URL to `https://baizememory.com/mcp`, and enter header `Authorization: Bearer <BAIZE_API_KEY>`.
4. Ask WorkBuddy to check your Baize Memory status (`baize_manage` with `action: "status"`) to confirm the connection.

## Package Contents

- `connector-meta.json`: 5-language metadata (`zh-CN`, `zh-TW`, `en`, `ja`, `ko`), auth spec, and links.
- `mcp.json`: Remote `streamableHttp` MCP configuration (`https://baizememory.com/mcp`, 30s timeout).
- `token-schema.json`: User-supplied credential definition (`BAIZE_API_KEY`, `password` type).
- `icon.png`: Official 512×512 PNG logo.
- `skills/baize-memory/SKILL.md`: WorkBuddy connector skill guide.
- `docs/DETAIL.{zh,zh-TW,en,ja,ko}.md`: Full product guide in 5 languages.

## Everyday Examples

No commands to memorize — just talk naturally:

- "Check my Baize Memory status and next settling time."
- "Recall what I've been working on recently and my preferences."
- "Remember that I prefer concise, direct answers."
- "Search my knowledge base for notes on this project."
- "Show any pending memory strengthening questions or conflicts."

## Why I Built Baize Memory

Baize Memory didn't start as a product. I built it because I kept losing context every time I switched AI tools, and friends around me kept running into the same frustration.

Hope it gives you a more consistent experience across every AI you use. If you run into issues or have ideas to make it better, feel free to reach out: contact@baizememory.com

## License

Proprietary — official Baize Memory plugin. You may install and use the unmodified plugin solely to connect your AI tools to the Baize Memory service under your own account. Impersonating Baize Memory or presenting any copy as official, commercial use, and copying or redistribution are prohibited. See [LICENSE](./LICENSE) for the full terms.

## Lifecycle Hooks (WorkBuddy Code plugin)

This package also works as a WorkBuddy Code plugin
(`.codebuddy-plugin/plugin.json` + root `.mcp.json` + `hooks/hooks.json`):
`SessionStart` (`memory_index`), `UserPromptSubmit` (`memory_search` +
stash), `Stop` (filtered `memory_write`, `source=hook:workbuddy`).
Hook commands reference `${CODEBUDDY_PLUGIN_ROOT}`; authentication uses
`BAIZE_API_KEY` (environment) or the non-plaintext local store at `~/.dsh/baize-memory-config.json` (OS keychain first — macOS Keychain / Linux Secret Service / Windows DPAPI — otherwise machine-bound AES-256-GCM ciphertext; the file never contains the plaintext key). Set `BAIZE_API_KEY` once and the hook persists it into that store, after which the env var can be removed. Legacy plaintext config files are migrated and deleted automatically. `Stop` payloads
carry no user text, so capture reads `transcript_path`, then the stashed
prompt. The `connector-meta.json` / `mcp.json` files remain for the
workbuddy.ai connector channel, which has no hook support.


## Memory Spaces (Personal & Team) & Consolidated MCP Surface

- **9 Tools · 2 Resources · 2 Prompts**: `memory_index` (call first), `memory_search`, `memory_get`, `memory_write` (`saved` / `deduplicated` / `quarantined` / `rejected_noise` / `rejected_secret`), `memory_forget`, `skill`, `asset`, `space` (`list` / `enter` / `exit`), `baize_manage`; resources `baize://index`, `baize://profile/core`; prompts `baize_catchup`, `baize_review`.
- **Memory Spaces (记忆空间)**: List personal and team Memory Spaces via `space({ action: "list" })`, switch via `space({ action: "enter", space: "<slug>" })`, or set `BAIZE_SPACE=<slug>` (or `selectedSpace` in `~/.dsh/baize-memory-config.json`) so WorkBuddy lifecycle hooks target the same Memory Space. Team Memory Spaces enforce read-only/frozen/locked rules and the team privacy firewall.
