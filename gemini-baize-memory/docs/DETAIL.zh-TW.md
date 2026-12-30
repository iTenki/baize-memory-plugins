# Baize Memory（白澤記憶）— Gemini

**Your memory, becoming a second you.**  
**所思皆沉澱，所言皆默契。**

面向個人與團隊的 **多 AI 記憶層（Multi AI Memory layer）** 官方 Gemini 擴充功能，基於遠端 Streamable HTTP MCP（`https://baizememory.com/mcp`）。一次接入後，Gemini 與你的其他 AI 工具共享同一套私有記憶體系，支援個人與團隊 **Memory Spaces（記憶空間）**、**主動 Hook 感知**、記憶畫像、知識圖譜、Skills、持有資產與雙時態歷史回溯。

## 核心能力

- **Memory Spaces（個人與團隊隔離）**：透過 `space` 工具在個人空間與團隊共享專案空間間切換；團隊空間具備唯讀/凍結控制與隱私隔離邊界。
- **記憶畫像、瞬時記憶與每日記憶**：新事實與決策即時入庫，依你的時區與訂閱週期自動去重、沉澱並產生多維畫像與每日/每週摘要。
- **記憶衝突與記憶加強**：新舊事實矛盾時並列呈現由你裁決，絕不靜默覆蓋；定期篩出關鍵易變記憶供 1 秒覆核。
- **知識圖譜、Skills 與持有資產**：沉澱人物/專案/規則關聯（知識庫）、可複用協作規範（Skills）以及裝置/網域/訂閱權益索引（`asset`）。
- **雙時態回溯（`as_of`）與主動 Hook**：支援依歷史時間點回查有效記憶快照；`BeforeAgent` / `AfterAgent` Hooks 自動同步上下文並過濾髒資料與金鑰。

## 統一 MCP 工具面（9 tools · 2 resources · 2 prompts）

`memory_index` · `memory_search` · `memory_get` · `memory_write` · `memory_forget` · `skill` · `asset` · `space` · `baize_manage`

- **Resources**：`baize://index`、`baize://profile/core`
- **Prompts**：`baize_catchup`、`baize_review`

## 安裝與接入

1. 從 `iTenki/baize-memory-plugins` 的 Releases 頁面（或 [baizememory.com/#/mcp](https://baizememory.com/#/mcp)）下載 `gemini-baize-memory.zip`。
2. 解壓縮後執行：

```bash
unzip -o gemini-baize-memory.zip -d ./gemini-baize-memory-pkg
gemini extensions install --path=./gemini-baize-memory-pkg/gemini-baize-memory
```

3. 設定 `export BAIZE_API_KEY="baize_memory_你的金鑰"`（`1 把專屬金鑰 = 1 個接入位`；MCP 呼叫與 Recall 無月度上限，僅設防濫用限流）。
4. 亦可直接接入遠端 MCP：`gemini mcp add --transport http baize https://baizememory.com/mcp --header "Authorization: Bearer $BAIZE_API_KEY"`，或在 Gemini Connected Apps 中使用 OAuth 2.1 連線。

## 隱私與授權

記憶資料歸屬使用者本人，不用於訓練公共模型，不出售，也不與其他使用者共享。完整條款請參閱 [隱私政策](https://baizememory.com/#/privacy) 與 [服務條款](https://baizememory.com/#/terms)。

本擴充功能為白澤記憶官方專有軟體，並非開源軟體；允許在本人授權帳號下用於日常工作與內部商業場景，未經書面許可不得冒充官方、修改、轉售、收費託管或再分發。詳見 `LICENSE`。

聯絡信箱：<contact@baizememory.com> · 官網：[baizememory.com](https://baizememory.com)
