# Baize Memory Plugins（白泽记忆官方插件合集）

[简体中文](README.md) · [English](README.en.md)

**Your memory, becoming a second you.**  
**所思皆沉淀，所言皆默契。**

面向个人与团队的 **多 AI 记忆层（Multi AI Memory layer）** 官方客户端插件合集。一次接入后，你在各个 AI 工具里共享同一套私有记忆体系——涵盖 **记忆画像、瞬时记忆、每日记忆、知识图谱、Skills、持有资产与双时态历史回溯**，并支持个人与团队 **Memory Spaces（记忆空间）** 隔离。

> 说明：DeepSeek Harness 独立插件仓库（用于 `dsh-market` 收录）仍维护于 `iTenki/dsh-baize-memory`；通用 MCP 接入目录仓库为 `iTenki/baize-memory-mcp`。

## 支持的插件包（GitHub Releases）

每次发版会在本仓库 Releases 中提供与官网同口径的压缩包（`<platform>-baize-memory.zip`）：

| 平台 | 插件目录 / 安装包 | 接入形态 |
| :--- | :--- | :--- |
| Gemini CLI / Connected Apps | `gemini-baize-memory` / `gemini-baize-memory.zip` | 远程 MCP + Hooks |
| Claude Code | `claude-code-baize-memory` / `claude-code-baize-memory.zip` | 远程 MCP + Hooks |
| ChatGPT / Codex | `chatgpt-codex-baize-memory` / `chatgpt-codex-baize-memory.zip` | 远程 MCP + Hooks |
| WorkBuddy | `workbuddy-baize-memory` / `workbuddy-baize-memory.zip` | 远程 MCP + Hooks |
| Qoder | `qoder-baize-memory` / `qoder-baize-memory.zip` | 远程 MCP + Hooks |
| Cursor | `cursor-baize-memory` / `cursor-baize-memory.zip` | 远程 MCP + Hooks |
| Windsurf | `windsurf-baize-memory` / `windsurf-baize-memory.zip` | 远程 MCP + Hooks |
| Antigravity | `antigravity-baize-memory` / `antigravity-baize-memory.zip` | 远程 MCP + Hooks |
| DeepSeek Harness | `iTenki/dsh-baize-memory` | 独立仓库 / DSH 插件市场 |

## 核心能力

- **Multi AI Memory layer（个人与团队双层）**：通过 **Memory Spaces（记忆空间）** 管理个人记忆与团队共享项目记忆；团队空间具备只读/冻结状态与隐私隔离边界。
- **记忆画像、瞬时记忆与每日记忆**：实时写入、按时区与订阅周期自动去重沉淀，形成多维画像与每日/每周摘要。
- **记忆冲突与记忆加强**：新旧事实矛盾时并列呈现由你裁决，绝不静默覆盖；定期筛出关键易变记忆供 1 秒复核确认。
- **知识图谱、Skills 与持有资产**：自动提炼人物/项目/规则关系与可复用协作规范（Skills），集中管理设备、域名、订阅与权益。
- **双时态回溯（`as_of`）**：通过 `memory_search` 按历史时间点回查当时的有效记忆快照。
- **主动 Hook 感知 + 零黑盒边界**：支持的桌面/CLI 客户端可在会话启动与结束后自动注入上下文与沉淀候选项，客户端内置防脏数据与密钥过滤。

## 统一 MCP 工具面（9 tools · 2 resources · 2 prompts）

| 工具 | 作用 |
| :--- | :--- |
| `memory_index` | 轻量主目录索引（数量、核心 `#id`、待处理冲突与加强），新会话优先调用 |
| `memory_search` | 统一召回（`auto` / `profile` / `knowledge` / `daily` / `as_of` 历史快照） |
| `memory_get` | 按 `#id` 读取完整原文与溯源链 |
| `memory_write` | 写入长期事实、偏好或团队决策 |
| `memory_forget` | 预览或遗忘过时/错误条目（留墓碑防复生） |
| `skill` | 查询与读取激活的 Skills 及变更历史（`list` / `get` / `history`） |
| `asset` | 查询持有资产索引、详情与变动记录（`index` / `get` / `changes`） |
| `space` | 列出、进入或退出个人与团队 Memory Spaces（`list` / `enter` / `exit`） |
| `baize_manage` | 查看沉淀状态/排期、裁决冲突、回答加强问题或查看指南 |

- **Resources**：`baize://index`、`baize://profile/core`
- **Prompts**：`baize_catchup`、`baize_review`

## 快速接入

1. 登录 [baizememory.com](https://baizememory.com/#/mcp) 创建专属密钥（`1 把专属密钥 = 1 个接入位`；MCP 调用与 Recall 无月度上限，仅设防滥用限流）。
2. 从本仓库 Releases 或官网下载对应平台的 `<platform>-baize-memory.zip`，按各子目录 `README.md` 安装并配置 `BAIZE_API_KEY`。
3. 在对话中让 AI 调用 `memory_index` 或 `baize_manage({ action: "status" })` 验证连接。

## 隐私与数据归属

- 记忆数据归属用户本人，不用于训练公共模型，不出售，也不与其他用户共享。
- 每位用户数据严格隔离，仅通过你授权的密钥或 OAuth 连接器访问。
- 完整规则请参阅 [隐私政策](https://baizememory.com/#/privacy) 与 [服务条款](https://baizememory.com/#/terms)。

## 许可说明

本仓库内所有插件均为白泽记忆官方专有软件，并非开源软件。你可在本人授权的白泽记忆账号下安装和使用未经修改的插件，包括日常工作与内部商业场景。未经书面许可，不得冒充官方、转售/收费托管、修改衍生或再分发。完整条款见 [LICENSE](./LICENSE)。

联系邮箱：<contact@baizememory.com> · 官网：[baizememory.com](https://baizememory.com)
