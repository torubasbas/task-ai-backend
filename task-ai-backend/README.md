# TaskAI - AIタスク管理アシスタント

NotionとAI（Gemini）を連携させたタスク管理・実行ツール

## 🎯 主な機能

### Phase 1（現在実装済み）
- ✅ Webアプリのチャット画面
- ✅ AIによる自然言語タスク操作
- ✅ Notion連携（CRUD）
- ✅ タスク一覧表示
- ✅ リアルタイムタスク更新

### Phase 2（今後実装予定）
- ⏳ Function Calling による高度な会話
- ⏳ タスク自動推定（期限・工数・優先度）
- ⏳ フォーカスタスク提示機能
- ⏳ 朝ブリーフィング会話フロー

### Phase 3（今後実装予定）
- ⏳ LINE Messaging API 連携
- ⏳ GAS 通知スクリプト（7:00/13:00/18:00）
- ⏳ LINE経由タスク登録

---

## 🚀 セットアップ手順

### 1. 前提条件

- Node.js 18以上
- Notion アカウント
- Google アカウント（Gemini API用）
- GitHub アカウント（デプロイ用）

### 2. ローカル環境構築

```bash
# リポジトリをクローン
git clone <your-repo-url>
cd task-ai

# 依存関係をインストール
npm install

# 開発サーバーを起動
npm run dev
```

ブラウザで `http://localhost:3000` を開いてください。

### 3. 環境変数の設定

`.env.local` ファイルはすでに設定済みです。
以下の値が正しく設定されているか確認してください：

```bash
NOTION_TOKEN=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
NOTION_DATABASE_ID=312d52fa1d54809e916bc8dc4c344094
GEMINI_API_KEY=AIzaSyCBhDImka6vL2mmNbWWpJlkX4SzSnr7LGQ
```

### 4. Notionデータベースの確認

以下のプロパティが設定されているか確認してください：

| プロパティ名 | 型 | 選択肢 |
|---|---|---|
| タスク名 | タイトル | - |
| ステータス | セレクト | 未着手、進行中、完了、保留 |
| 優先度 | セレクト | ガチ急ぎ、高め、普通、低め |
| 見込み工数 | 数値 | - |
| いつまでに | 日付 | - |

---

## 📦 ディレクトリ構造

```
task-ai/
├── src/
│   ├── app/
│   │   ├── layout.tsx           # ルートレイアウト
│   │   ├── page.tsx             # メインページ
│   │   ├── globals.css          # グローバルCSS
│   │   └── api/                 # API Routes
│   │       ├── tasks/route.ts
│   │       ├── tasks/[id]/route.ts
│   │       └── chat/route.ts
│   ├── components/              # Reactコンポーネント
│   │   ├── Header.tsx
│   │   ├── TasksPanel.tsx
│   │   ├── TaskCard.tsx
│   │   ├── ChatPanel.tsx
│   │   └── ChatMessage.tsx
│   └── lib/                     # ライブラリ・ユーティリティ
│       ├── notion.ts            # Notion API
│       ├── gemini.ts            # Gemini API
│       └── types.ts             # 型定義
├── package.json
├── tsconfig.json
├── next.config.js
└── .env.local
```

---

## 🔧 使い方

### タスクを追加

チャット画面で自然な言葉で入力：

```
「明日までにAの資料作成」
「今週金曜までにレポート提出」
「Bさんにメール返信、急ぎで」
```

AIが自動で以下を推定して登録します：
- 期限（「明日」→ 実際の日付に変換）
- 優先度（「急ぎ」→「ガチ急ぎ」など）
- 見込み工数（内容から推定）

### タスクを更新

```
「Aの資料、進行中にして」
「Bさんへのメール、完了！」
```

### タスク一覧を確認

```
「今日のタスク見せて」
「進行中のタスクは？」
```

### 次にやることを聞く

```
「次何やる？」
```

AIが優先度と期限から最適なタスクを提示します。

---

## 🌐 Vercelへのデプロイ

### 1. GitHubにプッシュ

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin <your-github-repo-url>
git push -u origin main
```

### 2. Vercelでインポート

1. [Vercel](https://vercel.com) にログイン
2. 「New Project」をクリック
3. GitHubリポジトリを選択
4. 環境変数を設定：
   - `NOTION_TOKEN`
   - `NOTION_DATABASE_ID`
   - `GEMINI_API_KEY`
5. 「Deploy」をクリック

数分でデプロイが完了し、URLが発行されます！

---

## 🔍 トラブルシューティング

### タスクが表示されない

1. Notion Integration が データベースに接続されているか確認
2. `.env.local` の `NOTION_DATABASE_ID` が正しいか確認
3. ブラウザのコンソールでエラーを確認

### AIが応答しない

1. `.env.local` の `GEMINI_API_KEY` が正しいか確認
2. Gemini API の無料枠を使い切っていないか確認
3. ネットワーク接続を確認

### デプロイ後に動かない

1. Vercelの環境変数が正しく設定されているか確認
2. デプロイログでエラーを確認
3. Notion Integration の Webhook URL を確認

---

## 📝 今後の開発予定

- [ ] Phase 2: Function Calling による高度なタスク操作
- [ ] Phase 2: タスク自動推定の精度向上
- [ ] Phase 2: 朝ブリーフィング機能
- [ ] Phase 3: LINE 通知機能
- [ ] Phase 3: GAS 定期実行
- [ ] Phase 4: エラーハンドリング強化
- [ ] Phase 4: パフォーマンス最適化

---

## 📄 ライセンス

MIT

---

## 🙋 サポート

問題が発生した場合は、GitHubのIssuesで報告してください。
