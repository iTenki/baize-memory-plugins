# Baize Memory (白泽记忆) — Antigravity Hook Plugin

Connects Google Antigravity to **Baize Memory MCP** (`https://baizememory.com/mcp`) with **Agent Plugins 1.1 portable hooks**, so recall and durable-fact capture run automatically at lifecycle events, with built-in filtering for secrets and other sensitive information and **Memory Space (记忆空间)** support.

把 Google Antigravity 接入白泽记忆，通过 Agent Plugins 1.1 便携 Hook 在生命周期事件上自动召回、自动沉淀长期记忆，内置密钥等敏感信息过滤，支持个人与团队记忆空间。

This is a portable Agent Plugins 1.1.0 package: `plugin.json`, `hooks.json`, and `mcp.json` declare the 1.1.0 schemas. Portable hooks (including `UserPromptSubmit`) are supported in the Antigravity App.

## What the hooks do

| Portable hook | Baize action |
| --- | --- |
| `SessionStart` | Calls `memory_index` and returns the memory index as flat `additional_context`. |
| `UserPromptSubmit` | Saves your prompt for the end-of-turn capture and returns relevant memories (`memory_search`, `scope: "auto"`) as `additional_context`. |
| `Stop` | Captures durable facts from the saved prompt and writes them with `memory_write` (`source=hook:antigravity`). Never asks the agent to continue. |

When there is nothing to add, the hook prints nothing: portable hooks treat `{}` as invalid output. The launcher is PATH-resilient (`node` or `bun` in the usual install locations, including `~/.bun/bin`, Homebrew, Volta, asdf). If no runtime is found it exits `0` with empty output, so the conversation is never blocked.

The portable contract runs `command` directly, not through a shell, so each handler uses `"command": "sh"` with the launcher in `args`, and `${PLUGIN_ROOT}` is expanded in `args`.

## Install

1. Sign in at [Baize Memory](https://baizememory.com) and create an API key.
2. Unzip this package.
3. Put your key into `mcp.json` (replace `${BAIZE_API_KEY}`) so the MCP connection can authenticate.
4. Install the folder as a plugin, for example with the Antigravity CLI:
   ```bash
   agy plugin validate ./antigravity-baize-memory
   agy plugin install ./antigravity-baize-memory
   agy plugin list
   ```
   Or add it from **Plugins** in the Antigravity App. Enable it under **Plugins > Installed** if it is held disabled.
5. Make the key available to the hooks: export `BAIZE_API_KEY` (or rely on a key already saved on this computer by another Baize plugin).
6. Start a new conversation. Ask the agent to call `memory_index` to confirm the MCP connection.

Manual MCP setup (without the plugin's MCP file): merge `mcp_config.json` from this folder into `~/.gemini/config/mcp_config.json`. Native Antigravity hooks (`.agents/hooks.json`, `~/.gemini/config/hooks.json`) use a different format and have no `UserPromptSubmit` event, so use this plugin package for automatic hooks.

## 安装（中文）

1. 登录 [白泽记忆](https://baizememory.com) 并创建 API Key。
2. 解压本包，把 `mcp.json` 里的 `${BAIZE_API_KEY}` 换成你的密钥。
3. 安装插件：`agy plugin install ./antigravity-baize-memory`，或在 Antigravity App 的 Plugins 中添加；如显示为停用，请在 **Plugins > Installed** 中启用。
4. 为 Hook 设置环境变量 `BAIZE_API_KEY`（本机已保存过白泽密钥时会自动复用）。
5. 新建对话，让 AI 调用 `memory_index` 确认 MCP 已连接。

不通过插件配置 MCP 时，可把本包的 `mcp_config.json` 合并进 `~/.gemini/config/mcp_config.json`。

## Memory Space (记忆空间)

Set `BAIZE_SPACE=<slug>` to bind automatic hooks to a specific personal or team Memory Space.

## Self-test

```bash
node hooks/baize-hook.mjs --self-test
```

## License

Proprietary — official Baize Memory plugin. See [LICENSE](./LICENSE).
