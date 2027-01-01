# feedly-to-raindrop

Feedly から保存した記事を Raindrop.io に自動転送する AWS Lambda 関数です。

## セットアップ

### Raindrop.io アプリケーション登録

1. [Raindrop.io](https://raindrop.io) にログイン
2. [Integrations 設定](https://app.raindrop.io/settings/integrations) にアクセス
3. 「Create new app」をクリック
4. アプリケーション情報を入力：
   - **Name**: `feedly-to-raindrop`
   - **Description**: `Feedly から Raindrop への自動転送システム`
   - **Redirect URI**: `http://localhost:8080/raindrop`
5. 作成後、Client ID と Client Secret を取得

### 環境変数設定

```sh
# Raindrop.io 認証情報
export RAINDROP_CLIENT_ID="取得したClient ID"
export RAINDROP_CLIENT_SECRET="取得したClient Secret"
export SSM_PARAMETER_RAINDROP="/feedly-to-raindrop/raindrop-token"

# Feedly 認証情報
export FEEDLY_CLIENT_ID="あなたのFeedly Client ID"
export FEEDLY_CLIENT_SECRET="あなたのFeedly Client Secret"
export SSM_PARAMETER_FEEDLY="/feedly-to-raindrop/feedly-token"
```

### ローカル開発

```sh
# OAuth 認証サーバーを起動
npx tsx src/server.ts

# ブラウザで OAuth 認証を実行
open http://localhost:8080/

# 認証完了後、サーバーを停止してバッチを実行
npx tsx src/run.ts
```

## デプロイ

```sh
# 差分の確認だけ
make plan

# ビルドしてデプロイ（差分を確認して yes を入力すると適用される）
make deploy
```

初回は ssm モードで OAuth 認証を通します。

```sh
STORE_MODE=ssm npx tsx src/server.ts
open http://localhost:8080/
STORE_MODE=ssm npx tsx src/run.ts
```

動作確認。`make invoke` は本番の Lambda を実行するため、保存済みの記事があれば実際に転送されます。

```sh
make invoke
make logs
```

## 動作概要

1. AWS Lambda で10分間隔で定期実行（EventBridge Scheduler使用）
2. Feedly から保存済み記事を取得
3. 各記事を Raindrop.io にブックマーク追加（タイトル情報も含む）
4. Feedly の保存済み記事を削除
5. 失敗時は SNS トピック経由でメール通知

## link

- https://gist.github.com/d3m3vilurr/5904029
