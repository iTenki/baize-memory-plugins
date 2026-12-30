# Baize Memory (白泽记忆) — Claude Code & Cursor Plugin

This package connects Claude Code and Cursor to **Baize Memory MCP** (`https://baizememory.com/mcp`) and moves recall and durable-fact capture into host lifecycle hooks with a built-in filter for secrets and other sensitive information and **Memory Space (记忆空间)** support.

## API Key & Memory Space Resolution
1. `BAIZE_API_KEY` environment variable (persisted non-plaintext on first use, then removable).
2. Non-plaintext local store at `~/.dsh/baize-memory-config.json` (OS keychain first — macOS Keychain / Linux Secret Service / Windows DPAPI — otherwise machine-bound AES-256-GCM ciphertext; never plaintext).
3. **Memory Space (记忆空间)**: Set `BAIZE_SPACE=<slug>` (or `selectedSpace` in `~/.dsh/baize-memory-config.json`) so automatic lifecycle hooks target your chosen personal or team Memory Space. Key rotation preserves `selectedSpace` automatically.

## Consolidated MCP Surface (9 Tools · 2 Resources · 2 Prompts)
- **Tools**: `memory_index` (call first), `memory_search`, `memory_get`, `memory_write` (returns `saved` / `deduplicated` / `quarantined` / `rejected_noise` / `rejected_secret`), `memory_forget`, `skill`, `asset`, `space` (`list` / `enter` / `exit`), `baize_manage` (`status` / `resolve_conflict` / `answer_strengthen` / `guide`).
- **Resources**: `baize://index`, `baize://profile/core`.
- **Prompts**: `baize_catchup`, `baize_review`.

## Personal & Team Memory Spaces (个人与团队记忆空间)
- List accessible personal and team Memory Spaces with `space({ action: "list" })`, switch session context with `space({ action: "enter", space: "<slug>" })`, or pass `space` per call.
- Landing priority: locked/pinned key > explicit `space` > entered session space > unlocked key-bound > `default`.
- In **Team Memory Spaces** (`kind === "team"`), respect read-only/frozen/locked rules and the team privacy firewall (no personal private data, credentials, or raw customer PII; focus on team decisions, SOPs/Skills, and project knowledge).

## Claude Code
Install this folder as a plugin or merge `hooks/hooks.json` into `~/.claude/settings.json`.
Hooks wired: `SessionStart` (`memory_index`), `UserPromptSubmit` (`memory_search`), `Stop` (filtered `memory_write`, `source=hook:claude-code`).

## Cursor
Copy `hooks/baize-hook.mjs` to `~/.baize/baize-hook.mjs` and merge `cursor-hooks.example.json` into `~/.cursor/hooks.json`.
Hooks wired: `sessionStart` (`memory_index` via flat `additional_context`), `beforeSubmitPrompt` (stash + recall; Cursor cannot inject context here per official docs), `stop` (filtered `memory_write` from transcript/stash, `source=hook:cursor`; aborted/error turns are not captured).

## Anti-Dirty-Data Gate
Run self-test anytime:
```bash
node hooks/baize-hook.mjs --self-test
```

## License
Proprietary — official Baize Memory plugin. See [LICENSE](./LICENSE) for full terms.
