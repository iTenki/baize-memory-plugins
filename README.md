# Baize Memory（白泽记忆）— Gemini

**Your memory, settled — so every agent knows you like you do.**  
**所思皆沉淀，所言皆默契。**

Cross-AI long-term memory powered by **Baize Memory MCP** (`https://baizememory.com/mcp`). Connect once to retain your profile, preferences, daily memory, knowledge base, and active Skills across AI tools.

**Languages / 多语言文档**：[简体中文](./docs/DETAIL.zh.md) · [繁體中文](./docs/DETAIL.zh-TW.md) · [English](./docs/DETAIL.en.md) · [日本語](./docs/DETAIL.ja.md) · [한국어](./docs/DETAIL.ko.md)

## Why Baize Memory

- **Clarity over silent overwrites (通晓条理，去伪存真)**: When new and old memories conflict, Baize never silently overwrites them — you decide which version is right.
- **Experience distilled into Skills (所历皆沉淀，化为个人 Skill)**: Your habits, rules, and preferences settle on schedule into reusable Skills across every connected AI.
- **Your memory data belongs to you (记忆数据所有权归属用户本人)**: We do not use your memories to train public models, sell them, or share them with other users; they are processed solely to provide the service under our [Privacy Policy](https://baizememory.com/#/privacy) and [Terms](https://baizememory.com/#/terms). Settled memories can be exported, edited, or deleted anytime; analytical data such as Memory Portrait and Memory Graph is not exportable and is permanently destroyed upon deletion or account closure.

## Prerequisites

- Gemini CLI (for CLI extension usage) or access to Google Connected Apps Platform (for the official Gemini connector).
- A Baize Memory account and an API key (`baize_memory_...`) generated at [baizememory.com/#/mcp](https://baizememory.com/#/mcp).
- Outbound HTTPS access to `https://baizememory.com/mcp`.

## Permissions & Credentials

- **Credential required**: `BAIZE_API_KEY` (passed as `Authorization: Bearer ${BAIZE_API_KEY}` over HTTPS Streamable HTTP) for Gemini CLI, or OAuth 2.1 for the official Gemini Connected Apps connector.
- **No local file execution**: Connects solely to the remote Baize Memory MCP endpoint; does not read local disks, run shell commands, or store secrets in the package.
- **Privacy**: All memories belong to the authenticated account and can be reviewed, exported, or deleted anytime at [baizememory.com](https://baizememory.com).

## Installation & Setup

Install the Gemini CLI extension from a local clone or unpacked package:

```bash
gemini extensions install --path=./plugins/gemini-baize-memory
```

Or add the remote MCP server directly in Gemini CLI:

```bash
gemini mcp add --transport http baize https://baizememory.com/mcp --header "Authorization: Bearer $BAIZE_API_KEY"
```

Then:

1. Sign in at [Memory Connect](https://baizememory.com/#/mcp) to create a dedicated API key (`1 key = 1 slot`).
2. Set `export BAIZE_API_KEY=baize_memory_...` in your shell environment.
3. Ask Gemini to check your Baize Memory status (`settling_status`) to confirm the connection.

**Official Gemini Connector (Connected Apps Platform)**: Google's official connector channel does not require a GitHub extension. Apply for Connected Console preview access, configure `https://baizememory.com/mcp` with OAuth 2.1, upload `icon.png` (512×512 PNG), complete domain verification (`/.well-known/google-connected-apps`), test in Developer Mode, and submit for Google review.

## Available Tools

| Tool | Purpose | Quota |
| :--- | :--- | :--- |
| `memory_recall` | Recall long-term profile, preferences, and recent facts | Counts toward monthly Recall cap |
| `daily_memory_get` | Retrieve daily memory and open-loop items | Counts toward monthly Recall cap |
| `knowledge_search` | Search personal knowledge base entities and relations | Counts toward monthly Recall cap |
| `profile_get` | Read structured long-term memory profile | Counts toward monthly Recall cap |
| `memory_write` | Record new enduring facts, preferences, decisions, or corrections | **Not blocked by monthly Recall cap** |
| `memory_forget` | Remove outdated or incorrect entries | Does not count toward Recall cap |
| `memory_conflict_resolve` | Resolve pending memory conflicts | Does not count toward Recall cap |
| `memory_strengthen_answer` | Answer memory strengthening questions | Does not count toward Recall cap |
| `settling_status` | View plan, next settling time, and memory/MCP counts | Does not count toward Recall cap |
| `baize_guide` | Get onboarding and usage guidance | Does not count toward Recall cap |

## Everyday Examples

No commands to memorize — just talk naturally:

- "Check my Baize Memory status and next settling time."
- "Recall what I've been working on recently and my preferences."
- "Remember that I prefer concise, direct answers."
- "What are my pending memory conflicts or strengthening questions?"

## Quota & Stability Guidelines

- **Monthly quota policy**: Plan limits apply **only to MCP Recall calls**. Writing new memories (`memory_write`) is never blocked by the monthly recall cap.
- **Anti-abuse rate limits**: Default limits are **60 req/min per key** and **180 req/min per account**. Repeated `429` responses trigger a temporary cooldown; 10 failed auth attempts in 15 minutes lock the IP.
- **Best practices**: Call `memory_recall` once per new conversation; batch related enduring facts into one `memory_write`; stop retrying immediately on HTTP `429` or `401`.

## Official Links

- Overview: https://baizememory.com/#/
- API Keys & Connect: https://baizememory.com/#/mcp
- Instant Memory: https://baizememory.com/#/instant
- Memory Strengthening: https://baizememory.com/#/strengthen
- Memory Conflicts: https://baizememory.com/#/conflicts
- Knowledge Graph & Skills: https://baizememory.com/#/knowledge
- Plans & Quota: https://baizememory.com/#/plans
- Settling Schedule: https://baizememory.com/#/settings

## Why I Built Baize Memory

Baize Memory didn't start as a product. I built it because I kept losing context every time I switched AI tools, and friends around me kept running into the same frustration.

Hope it gives you a more consistent experience across every AI you use. If you run into issues or have ideas to make it better, feel free to reach out: contact@baizememory.com

## License

Proprietary — official Baize Memory plugin. You may install and use the unmodified plugin solely to connect your AI tools to the Baize Memory service under your own account. Impersonating Baize Memory or presenting any copy as official, commercial use, and copying or redistribution are prohibited. See [LICENSE](./LICENSE) for the full terms.

专有许可——白泽记忆官方插件。您仅可安装并使用未经修改的本插件，以您本人的账号接入白泽记忆服务；禁止冒充官方、商业使用及复制再分发。完整条款见 [LICENSE](./LICENSE)。
