# 支持率リアルタイム - 政党支持率リアルタイム投票

日本の政党支持率をリアルタイムで可視化するシンプルな投票サイト。

ログイン不要、2ステップで投票完了、結果は即座にグラフで確認。

## 特徴

- **リアルタイム更新** - Supabase Realtime による即座の結果反映
- **シンプルな投票** - 年齢層→政党の2ステップで完了
- **美しいグラフ** - 円グラフ・棒グラフで視覚的に確認
- **年齢層別フィルター** - 世代別の支持率を比較
- **1日1回制限** - 公平性を保つ投票制限
- **投票履歴** - 自分の投票履歴を確認可能

## 技術スタック

- Next.js 16 + TypeScript
- Tailwind CSS 4
- Prisma + PostgreSQL (Supabase)
- Supabase Realtime（リアルタイム更新）
- Recharts（グラフ）
- Vercel（ホスティング）

## セットアップ

### 1. Supabaseプロジェクトを作成

1. [Supabase](https://supabase.com) でアカウント作成
2. 新しいプロジェクトを作成（リージョン: Tokyo推奨）
3. プロジェクトの初期化を待つ

### 2. 環境変数を設定

`.env` ファイルを作成し、以下の値を設定：

```env
# Prisma用（Supabase Dashboard > Project Settings > Database）
# "Connection string" の URI をコピー（Transaction pooler推奨）
DATABASE_URL="postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-ap-northeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true"

# 直接接続URL（マイグレーション用）
# "Connection string" の Session pooler または Direct の URI
DIRECT_URL="postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-ap-northeast-1.pooler.supabase.com:5432/postgres"

# Supabaseクライアント用（Project Settings > API）
NEXT_PUBLIC_SUPABASE_URL="https://[PROJECT-REF].supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
```

### 3. データベースをセットアップ

```bash
# 依存関係をインストール
npm install

# スキーマをSupabaseにプッシュ
npm run db:push

# 初期データ（政党・年齢層）を投入
npm run db:seed
```

### 4. Supabase Realtimeを有効化

Supabase Dashboard で:
1. Database > Replication に移動
2. `Vote` テーブルの Realtime を有効化

### 5. 開発サーバーを起動

```bash
npm run dev
```

[http://localhost:3000](http://localhost:3000) でアクセス

## Vercelへのデプロイ

1. GitHubにリポジトリをプッシュ
2. Vercelでプロジェクトをインポート
3. 環境変数を設定（上記4つ全て）
4. デプロイ

## 対応政党

1. 自由民主党
2. 立憲民主党
3. 日本維新の会
4. 公明党
5. 日本共産党
6. 国民民主党
7. れいわ新選組
8. 社会民主党
9. 参政党
10. その他・無所属
11. 支持政党なし

## 年齢層

- 10代
- 20代
- 30代
- 40代
- 50代
- 60代以上

## スクリプト

```bash
npm run dev        # 開発サーバー起動
npm run build      # プロダクションビルド
npm run start      # プロダクションサーバー起動
npm run db:push    # スキーマをDBにプッシュ
npm run db:seed    # 初期データ投入
npm run db:studio  # Prisma Studio起動
```
