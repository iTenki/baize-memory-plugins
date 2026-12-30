# Baize Memory (白泽记忆) — Windsurf / Devin Desktop Hook Plugin

Connects Windsurf / Devin Desktop (Devin Local agent) to **Baize Memory MCP** (`https://baizememory.com/mcp`) and moves recall and durable-fact capture into lifecycle hooks, with a built-in filter for secrets and other sensitive information and **Memory Space (记忆空间)** support.

把 Windsurf / Devin Desktop 接入白泽记忆，通过生命周期 Hook 自动召回、自动沉淀长期记忆，内置敏感信息过滤，支持个人与团队记忆空间。

Devin Desktop shares its hook format with Devin CLI: hooks live in `.devin/hooks.v1.json`, where the hooks object is the whole file (no `"hooks"` wrapper). User-level hooks go under the `"hooks"` key of `~/.config/devin/config.json`.

## What the hooks do

| Devin hook | Baize action |
| --- | --- |
| `SessionStart` | Calls `memory_index` and injects the memory index (`hookSpecificOutput.additionalContext`). |
| `UserPromptSubmit` | Saves your prompt for the end-of-turn capture and injects relevant memories (`memory_search`, `scope: "auto"`). |
| `Stop` | Captures durable facts from the saved prompt and writes them with `memory_write` (`source=hook:windsurf`). |

Every hook runs through a PATH-resilient launcher that finds `node` or `bun` even with a minimal GUI `PATH`. If no runtime is found it prints `{}` and exits `0`, so the agent is never blocked. The hooks never return a `block` decision.

## Install (macOS / Linux)

1. Sign in at [Baize Memory](https://baizememory.com) and create an API key.
2. Unzip this package and copy the hook engine:
   ```bash
   mkdir -p ~/.baize/hooks
   cp hooks/baize-hook.mjs ~/.baize/hooks/baize-hook.mjs
   ```
3. Hooks, project level: copy `hooks.v1.json` to `<project>/.devin/hooks.v1.json`. If that file already exists, append the Baize entries to the `SessionStart`, `UserPromptSubmit`, and `Stop` arrays instead of replacing the file.
   User level (all projects): copy the same three event arrays under the `"hooks"` key in `~/.config/devin/config.json` (Windows: `%APPDATA%\devin\config.json`).
4. MCP, so the agent can also call the Baize tools directly: merge `mcp_config.json` into `~/.config/devin/mcp_config.json` (user) or `<project>/.devin/mcp_config.json` (project). Put your key in place of `${BAIZE_API_KEY}` if the client does not expand it.
   Older Windsurf versions (before the Devin Desktop rename) read `~/.codeium/windsurf/mcp_config.json` (some builds `~/.codeium/mcp_config.json`); use the same `mcpServers` entry there, with `"serverUrl"` accepted as an alias of `"url"`.
5. Make the key available to the hooks: export `BAIZE_API_KEY` (or rely on a key already saved on this computer by another Baize plugin).
6. Restart Devin Desktop and run `/hooks` to confirm the Baize hooks are loaded.

## 安装（中文）

1. 登录 [白泽记忆](https://baizememory.com) 并创建 API Key。
2. 解压后执行 `mkdir -p ~/.baize/hooks && cp hooks/baize-hook.mjs ~/.baize/hooks/baize-hook.mjs`。
3. 项目级：把 `hooks.v1.json` 放到 `<项目>/.devin/hooks.v1.json`；如果已存在，就把白泽的条目追加到对应事件数组里，不要覆盖原文件。用户级：把同样的三个事件数组放到 `~/.config/devin/config.json` 的 `"hooks"` 键下。
4. MCP：把 `mcp_config.json` 合并进 `~/.config/devin/mcp_config.json` 或 `<项目>/.devin/mcp_config.json`。旧版 Windsurf 使用 `~/.codeium/windsurf/mcp_config.json`。
5. 为 Hook 设置环境变量 `BAIZE_API_KEY`（本机已保存过白泽密钥时会自动复用）。
6. 重启 Devin Desktop，运行 `/hooks` 确认已加载。

## Memory Space (记忆空间)

Set `BAIZE_SPACE=<slug>` to bind automatic hooks to a specific personal or team Memory Space.

## Self-test

```bash
node ~/.baize/hooks/baize-hook.mjs --self-test
```

## License

Proprietary — official Baize Memory plugin. See [LICENSE](./LICENSE).
