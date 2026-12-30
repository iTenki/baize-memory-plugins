# Baize Memory (白泽记忆) — Cursor Hook Plugin

Connects Cursor to **Baize Memory MCP** (`https://baizememory.com/mcp`) and moves recall and durable-fact capture into Cursor lifecycle hooks, with a built-in filter for secrets and other sensitive information and **Memory Space (记忆空间)** support.

把 Cursor 接入白泽记忆，并通过 Cursor 生命周期 Hook 自动召回、自动沉淀长期记忆，内置敏感信息过滤，支持个人与团队记忆空间。

## What the hooks do

| Cursor hook | Baize action |
| --- | --- |
| `sessionStart` | Calls `memory_index` and injects the memory index via flat `additional_context`. |
| `beforeSubmitPrompt` | Saves your prompt for the end-of-turn capture and recalls relevant memories (`memory_search`, `scope: "auto"`). Always answers `{"continue": true}`. |
| `stop` | Captures durable facts from the transcript or the saved prompt and writes them with `memory_write` (`source=hook:cursor`). Aborted or failed turns are not captured. |

Every hook runs through a PATH-resilient launcher: it finds `node` or `bun` in the usual install locations (including `~/.bun/bin`, Homebrew, Volta, asdf) even when Cursor starts with a minimal GUI `PATH`. If no runtime is found, the hook answers with a neutral JSON response and exits `0`, so the conversation is never blocked. Hook network calls time out after a few seconds and failures are silent.

## Install (macOS / Linux)

1. Sign in at [Baize Memory](https://baizememory.com) and create an API key.
2. Unzip this package and run the installer:
   ```bash
   cd cursor-baize-memory
   sh install.sh
   ```
   It copies `hooks/baize-hook.mjs` to `~/.baize/hooks/baize-hook.mjs` and merges `sessionStart`, `beforeSubmitPrompt`, and `stop` into `~/.cursor/hooks.json`. Existing hooks are kept; re-running replaces only the Baize entries.
3. Merge `mcp.json` from this folder into `~/.cursor/mcp.json` so Cursor can also call the Baize tools directly:
   ```json
   {
     "mcpServers": {
       "baize-memory": {
         "url": "https://baizememory.com/mcp",
         "headers": { "Authorization": "Bearer ${env:BAIZE_API_KEY}" }
       }
     }
   }
   ```
4. Make the key available to the hooks: export `BAIZE_API_KEY` for Cursor (GUI apps on macOS can use `launchctl setenv BAIZE_API_KEY <your key>`, then restart Cursor). If another Baize plugin already saved your key on this computer, the hooks reuse it automatically.
5. Restart Cursor and open a new chat. The Hooks output channel shows whether the hooks ran.

Manual install: copy `hooks/baize-hook.mjs` to `~/.baize/hooks/baize-hook.mjs`, then merge `hooks.json` into `~/.cursor/hooks.json` (append to each event array; do not delete your other hooks).

## 安装（中文）

1. 登录 [白泽记忆](https://baizememory.com) 并创建 API Key。
2. 解压本包后运行 `sh install.sh`：脚本会把 `hooks/baize-hook.mjs` 复制到 `~/.baize/hooks/baize-hook.mjs`，并把 `sessionStart`、`beforeSubmitPrompt`、`stop` 合并进 `~/.cursor/hooks.json`，不会删除你已有的 Hook，重复运行只会替换白泽自己的条目。
3. 把本包的 `mcp.json` 合并进 `~/.cursor/mcp.json`，让 Cursor 也能直接调用白泽工具。
4. 让 Hook 能读到密钥：为 Cursor 设置环境变量 `BAIZE_API_KEY`（macOS 图形界面可用 `launchctl setenv BAIZE_API_KEY <你的密钥>` 后重启 Cursor）。如果本机其他白泽插件已经保存过密钥，Hook 会自动复用。
5. 重启 Cursor 并新建对话即可。

## Memory Space (记忆空间)

Set `BAIZE_SPACE=<slug>` to bind automatic hooks to a specific personal or team Memory Space. Team spaces enforce their read-only / frozen rules and privacy firewall on the server.

## Self-test

```bash
node ~/.baize/hooks/baize-hook.mjs --self-test
```

## License

Proprietary — official Baize Memory plugin. See [LICENSE](./LICENSE).
