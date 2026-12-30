# Baize Memory 白泽记忆 — Qoder Plugin

Cross-agent long-term memory across personal and team **Memory Spaces (记忆空间)** powered by Baize MCP (`https://baizememory.com/mcp`).

## Setup
1. Sign in at [Baize Memory](https://baizememory.com/#/mcp) and create an API key (`baize_memory_...`).
2. Configure `BAIZE_API_KEY` in the plugin settings (optional: set `BAIZE_SPACE=<slug>` to bind lifecycle hooks to a specific personal or team Memory Space).
3. Ask Qoder to call `memory_index` or `baize_manage({ action: "status" })` to verify your Memory Space, plan, next settling time, instant memory, strengthening questions, pending conflicts, knowledge base entities, and active Skills.

## Consolidated MCP Surface (9 Tools · 2 Resources · 2 Prompts)
- **Tools**: `memory_index` (index-first), `memory_search` (`auto` / `profile` / `knowledge` / `daily` / `as_of`), `memory_get`, `memory_write` (`saved` / `deduplicated` / `quarantined` / `rejected_noise` / `rejected_secret`), `memory_forget`, `skill` (`list` / `get` / `history`), `asset` (`index` / `get` / `changes`), `space` (`list` / `enter` / `exit`), `baize_manage` (`status` / `resolve_conflict` / `answer_strengthen` / `guide`).
- **Resources**: `baize://index`, `baize://profile/core`.
- **Prompts**: `baize_catchup`, `baize_review`.

## Memory Spaces (个人与团队记忆空间)
- Call `space({ action: "list" })` to inspect accessible personal and team Memory Spaces, `space({ action: "enter", space: "<slug>" })` to switch the session space, or pass `space` per call.
- Team Memory Spaces enforce read-only/frozen/locked rules and a team privacy firewall (no personal private data, credentials, or raw customer PII); team Skills enter `candidate` review and conflicts preserve both versions.

## Recall Policy & Rate-Limit Guidelines
- MCP recall and write calls have **no monthly cap** — only anti-abuse rate limits (60 req/min per key, 180 req/min per account).
- **Index first**: Call `memory_index` before deep `memory_search` / `memory_get`; batch related enduring facts into one concise `memory_write`.
- **Stop immediately on `429` / `cooldown` or `401`**: Never retry-loop.

## License

Proprietary — official Baize Memory plugin. You may install and use the
unmodified plugin solely to connect your AI tools to the Baize Memory
service under your own account. Impersonating Baize Memory or presenting
any copy as official, commercial use, and copying or redistribution are
prohibited. See [LICENSE](./LICENSE) for the full terms.

专有许可——白泽记忆官方插件。您仅可安装并使用未经修改的本插件，以
您本人的账号接入白泽记忆服务；禁止冒充官方、商业使用及复制再分发。
完整条款见 [LICENSE](./LICENSE)。
