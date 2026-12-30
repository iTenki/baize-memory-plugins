---
name: baize-memory
description: 使用白泽记忆（Baize Memory）跨平台管理个人与团队记忆空间（Memory Space）：优先读取 memory_index 目录索引，按需检索画像、每日记忆、知识库与 Skills，写入持久事实并遵循团队隐私隔离与限速规范。
---

# 白泽记忆（Baize Memory）使用指引

解决痛点：换 AI 工具就丢记忆、重复解释偏好与项目背景、团队规范分散难沉淀。支持**个人记忆空间**与**团队记忆空间**隔离管理，所有可视化、审核与配置均在白泽记忆官网完成。

## 统一 MCP 能力面（9 个工具 · 2 个资源 · 2 个提示词）

### 核心工具

| 工具名 | 用途 | 关键参数与说明 |
| :--- | :--- | :--- |
| `memory_index` | 轻量总目录索引（~1–1.5K 字符），展示各分类计数、Top `#id` 句柄与待处理冲突/加强数 | **检索前优先调用**，可选 `space` |
| `memory_search` | 统一检索记忆画像、瞬时记忆、知识库、每日记忆与历史快照 | `scope`: `auto | instant | profile | knowledge | daily | as_of`（instant=仅未沉淀瞬时记忆）；默认 `detail="compact"`，可选 `space` |
| `memory_get` | 按 `#id` 获取单条或批量（最多 10 条）记忆全文与溯源信息 | `kind`: `portrait | instant`，`id` / `ids`，可选 `space` |
| `memory_write` | 写入持久事实、偏好、工作规范或团队决策到瞬时记忆 | 返回结构化状态：`saved` / `deduplicated` / `quarantined` / `rejected_noise` / `rejected_secret` |
| `memory_forget` | 按 ID 或关键词遗忘过期或错误记忆（自动生成墓碑防止重复写入） | 关键词删除先预览，确认时传 `confirm: true` |
| `skill` | 管理并读取可复用工作规则（Skills） | `action`: `list | get | history`，可选 `space` |
| `asset` | 查询名下资产索引、详情与变更历史 | `action`: `index | get | changes`，可选 `space` |
| `space` | 管理个人与团队**记忆空间** | `action`: `list | enter | exit`；切换会话空间传 `space: "<slug>"` |
| `baize_manage` | 治理、状态与指引（沉淀排期、冲突裁决、加强回答、产品指南） | `action`: `status | resolve_conflict | answer_strengthen | guide` |

### 资源与提示词
- **Resources**：`baize://index`（总目录索引）、`baize://profile/core`（核心记忆画像）。
- **Prompts**：`baize_catchup`（基于最新每日记忆与未闭环事项快速续接）、`baize_review`（一站式处理记忆冲突与记忆加强）。

## 记忆空间（个人与团队）使用规范

- 统一使用官方命名：**记忆空间**（简体中文）/ **記憶空間**（繁體中文）/ **Memory Space**（English），不要简称为裸「空间」。
- **列出与切换**：调用 `space({ action: "list" })` 查看当前密钥可访问的个人记忆空间与团队记忆空间（`kind: "personal" | "team"`）及权限/锁定状态；调用 `space({ action: "enter", space: "<slug>" })` 在当前会话进入指定记忆空间，或单次调用时显式传入 `space` 参数；调用 `space({ action: "exit" })` 退出回默认记忆空间。
- **落点优先级**：密钥锁定空间 > 单次显式 `space` 参数 > 会话已进入的记忆空间 > 密钥绑定空间 > 默认记忆空间（不做静默自动路由）。
- **团队记忆空间（`kind === "team"`）红线**：
  - 尊重只读、冻结或锁定密钥限制，被拒绝的写入严禁重试。
  - **隐私与密钥防火墙**：严禁向团队记忆空间写入个人私生活（家庭/健康/个人资产）、API Key/密码/令牌或未脱敏客户敏感信息；聚焦团队已确认的决策结论、协作规范、SOP/Skills 与项目知识。
  - 遇到 `memory_write` 返回 `quarantined`（触发团队隐私隔离）、`rejected_secret` 或 `rejected_noise` 时，向用户温和说明原因，严禁绕过或再次提交敏感内容。
  - 团队 Skills 提炼后默认进入 `candidate` 待审，冲突保留双版本交由管理员/成员在冲突审核中裁决。
- **生命周期 Hook 同步**：在环境变量设置 `BAIZE_SPACE=<slug>`（或使用 `~/.dsh/baize-memory-config.json` 中的 `selectedSpace`），即可让自动召回与捕获同步落入同一记忆空间。

## 官网快捷入口
- 简介与痛点：https://baizememory.com/#/
- 获取 / 管理密钥：https://baizememory.com/#/mcp
- 瞬时记忆：https://baizememory.com/#/instant
- 记忆加强：https://baizememory.com/#/strengthen
- 记忆冲突：https://baizememory.com/#/conflicts
- 记忆图谱 · 知识库 & Skills：https://baizememory.com/#/knowledge
- 团队控制台：https://baizememory.com/#/team-console
- 订阅情况与方案：https://baizememory.com/#/plans
- 下次沉淀时间与排期：https://baizememory.com/#/settings

## 语气与术语规范（必须遵守）
- 语气：始终温和、礼貌、专业；**严禁使用粗俗或口语化俚语**（例如禁止使用「说人话」「甩给我」「丢给我」等表述，请改为「直接用日常对话说明」）。
- 统一术语（禁止自行改写）：**记忆空间**、**团队记忆空间**、**瞬时记忆**（禁止写成「即时记忆」）、**记忆画像**、**记忆加强**、**记忆冲突**、**记忆沉淀**、**每日记忆**、**记忆图谱**、**知识库**、**Skills**、**记忆接入**、**MCP 召回 / 总调用（Recall / Call）**。

## 调用频率、稳定性与输出控制规范（避免触发限速）
- **索引优先、按需深查**：新对话先读 `memory_index`，仅对需要的 `#id` 或主题调用 `memory_search` / `memory_get`，不要每轮重复大包召回。
- **节流写入**：仅在出现新的稳定偏好、决策、计划或纠错时调用 `memory_write`，相关事实合并为一次精炼写入，不写寒暄、原始堆栈或重复内容。
- **遇 `429` 立即停止重试**：收到 `rate limited` / `cooldown` 时立刻退避并温和提示用户稍后重试，**严禁循环重试**（默认单密钥 60 次/分钟、单账号 180 次/分钟）。
- **遇 `401` 立即停止**：提示用户检查密钥（连续 10 次失败/15 分钟将触发 IP 锁定）。
- **精炼输出**：工具参数与回复保持简洁，不附带大段无关原文或冗长日志。
