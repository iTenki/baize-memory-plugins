# Baize Memory（白沢記憶）— Gemini

**Your memory, becoming a second you.**

個人とチーム向けの **Multi AI Memory layer**（公式 Gemini 拡張機能）です。リモート Streamable HTTP MCP（`https://baizememory.com/mcp`）を通じ、Gemini と他の AI ツールで **Memory Spaces**、**アクティブ Hook**、記憶ポートレート、知識グラフ、Skills、保有資産、双時態リコール（`as_of`）を共有できます。

## 主な機能

- **Memory Spaces（個人・チーム分離）**：`space` ツールで個人スペースとチーム共有スペースを切り替え。チーム空間は読み取り専用／凍結制御とプライバシー境界を備えます。
- **記憶ポートレート・瞬時記憶・デイリー記憶**：重要な事実を即時保存し、タイムゾーンとプラン周期に合わせて自動重複排除・定着させます。
- **記憶の競合解消と強化**：新旧情報の矛盾はサイレント上書きせず並べて提示し、ユーザーが判断。変わりやすい重要項目は 1 秒で確認できます。
- **知識グラフ・Skills・保有資産**：人物／プロジェクト／ルールの関係、再利用可能な Skills、デバイス・ドメイン・サブスク等の資産インデックス（`asset`）を自動整理します。
- **双時態リコール（`as_of`）とアクティブ Hook**：過去時点の有効な記憶スナップショットを参照でき、`BeforeAgent` / `AfterAgent` Hook がノイズと秘密情報を除外しつつ自動同期します。

## 統合 MCP ツール（9 tools · 2 resources · 2 prompts）

`memory_index` · `memory_search` · `memory_get` · `memory_write` · `memory_forget` · `skill` · `asset` · `space` · `baize_manage`

- **Resources**：`baize://index`、`baize://profile/core`
- **Prompts**：`baize_catchup`、`baize_review`

## インストールと設定

1. `iTenki/baize-memory-plugins` の Releases（または [baizememory.com/#/mcp](https://baizememory.com/#/mcp)）から `gemini-baize-memory.zip` をダウンロードします。
2. 展開してインストール：

```bash
unzip -o gemini-baize-memory.zip -d ./gemini-baize-memory-pkg
gemini extensions install --path=./gemini-baize-memory-pkg/gemini-baize-memory
```

3. 環境変数 `export BAIZE_API_KEY="baize_memory_your_key"` を設定します（`1 dedicated key = 1 slot`。MCP 呼び出しと Recall は月間上限なし・不正利用防止レート制限のみ）。
4. または `gemini mcp add --transport http baize https://baizememory.com/mcp --header "Authorization: Bearer $BAIZE_API_KEY"`、あるいは Gemini Connected Apps の OAuth 2.1 経由で接続できます。

## プライバシーとライセンス

記憶データの所有権はユーザー本人に帰属します。公開モデルの学習・販売・他ユーザーとの共有は行いません。詳細は [プライバシーポリシー](https://baizememory.com/#/privacy) および [利用規約](https://baizememory.com/#/terms) をご確認ください。

本拡張機能は公式の独自ソフトウェアであり、オープンソースではありません。承認済みアカウントでの日常業務・社内商用利用は許可されますが、事前の書面許可なく改変・なりすまし・転売・ホスティング提供・再配布することは禁止されます。詳細は `LICENSE` をご覧ください。

連絡先：<contact@baizememory.com> · 公式サイト：[baizememory.com](https://baizememory.com)
