# Googleログイン付きRender限定公開

> 2026年10月31日：認証情報のみを最小限管理し、履修・成績・プロフィールDBは導入しない。科目担当の学年・科目境界と音声APIは[AI先生の設計](../common/AI_TEACHER.md)に従い実装済み。音声経路にも認証・Origin・容量制限・no-storeを適用し、外部送信・保持条件を確認する。音声はサーバーからOpenAIへのHTTPS（文字起こし）・WSS（読み上げ）接続を使う。ブラウザと自サービス間は通常のHTTP APIを使う。音声のRender上の公開検証は未実施。

更新日：2026年10月18日

## 実装済みの構成

RenderのDocker Web Serviceを1つ使用する。Next.jsが公開ポートを受け、Python APIは同じコンテナの127.0.0.1:8000だけで待ち受ける。GoogleログインはAuthlibのOIDC Authorization Codeフロー（state、nonce、PKCE S256）を使う。PythonがGoogleの署名・発行者・宛先・期限を検証した後、確認済みメールアドレスを許可リストと照合する。

認証後のCookieはランダムなセッションIDのみ。Cookieにはユーザー情報やGoogleのアクセストークンを保存しない。sub・メール・有効期限はサーバーメモリに保存し、ログインから8時間で失効する。HTTPSではSecure、HttpOnly、SameSite=Laxを設定する。ログアウト時はサーバーのセッションと紐づく会話を削除する。許可リストはAPIリクエスト時にも照合する。

学習APIはすべて認証を要求する。匿名公開は稼働確認と認証用エンドポイントのみ。更新リクエストはAPP_URLと一致するOriginを必須にする。ログイン画面の表示制御だけに依存しない。公開される静的教材や画面コード自体には秘密を含めない。

DBは不要。**再デプロイ・再起動で全員ログアウトし、会話も消える。インスタンス・Pythonワーカーとも1つ限定。** 水平スケールする段階で共有セッションストアを導入する。進捗・成績の永続保存と児童向けの一般公開は今回の範囲外。

## 1. Google側の設定

1. Google Cloudで対象プロジェクトを選び、Google Auth PlatformのBrandingでアプリ名・連絡先などを設定する。
2. AudienceをExternal（外部）にする。開発中はTestingでよい。Googleのテストユーザー設定はアプリ側の許可リストの代わりにしない。
3. Data Accessはログインに必要な`openid`と`email`だけ。DriveやGmailの読み取り権限は不要。
4. Clientsで「ウェブアプリケーション」のOAuthクライアントを作成する。
5. 承認済みリダイレクトURIに、公開URLを使った次のURLを完全一致で登録する。

   `https://実際のサービス名.onrender.com/api/auth/callback`

6. クライアントID・シークレットをRenderへ設定する。ソースコードやチャットには貼らない。

この実装はサーバー側リダイレクト方式で、Googleのブラウザー用JavaScript SDKは使わない。JavaScript生成元の追加は不要。別途ローカル検証する場合は開発用クライアントを用意し、`http://127.0.0.1:3000/api/auth/callback`を登録する。本番用と開発用は分ける。

## 2. Render側の設定

GitHubへこのプロジェクトをpushした後、RenderでNew → Web Serviceからリポジトリを接続する。

- Language / Runtime：Docker
- Root Directory：リポジトリのルート（空欄）
- Dockerfile Path：`./Dockerfile`
- Health Check Path：`/api/ready`
- インスタンス数：1
- `npm run dev`は使わない。Dockerの起動コマンドを使用する。

`render.yaml`からBlueprintとして作成することもできる。2026年11月23日からテンプレートはfreeに合わせた。無料プランではスリープ・再起動に伴うログアウトを許容する。評価用の暗号化会話ログはGCSへ別途保存できるが、無料Renderには永続送信待ちキューを置かない。[設定と運用](CHAT_LOGS_GCS.md)を参照。

環境変数：

| 変数 | 値 |
| --- | --- |
| APP_ENV | `production` |
| AUTH_ENABLED | `true` |
| APP_URL | `https://実際のサービス名.onrender.com`（パスなし） |
| GOOGLE_CLIENT_ID | Googleで発行されたID |
| GOOGLE_CLIENT_SECRET | Googleで発行されたシークレット |
| SESSION_SECRET | 32文字以上のランダム値。Blueprintなら自動生成 |
| ALLOWED_EMAILS | `owner@gmail.com,tester@example.com` のようにカンマ区切り |
| OPENAI_API_KEY | 既存のAPIキー |
| AI_MODE | `openai`（画面確認だけなら`mock`） |
| OPENAI_MODEL_CHAT | `gpt-4.1-mini` または評価した対応モデル |

APP_URLを設定してからGoogleのリダイレクトURIを登録する。URLが事前に分からない場合はRenderが提示したURLを確認して設定・再デプロイする。認証設定が不足した本番環境は起動に失敗する設計で、認証なし公開には切り替わらない。

RenderのEnvironmentでメールを追加・削除して再デプロイする。リストが空の場合は起動を拒否する。Googleが返すメールアドレスとの完全一致（大文字・小文字を除く）で判定し、ワイルドカード・ドメイン全体の許可には対応しない。まず管理者自身のGmailまたは管理されたWorkspaceアカウントで試す。

## 3. 公開後の確認

1. 未ログインでログイン画面が出ること。`/api/health`が401、`/api/ready`が200になること。
2. 許可アカウントでログインでき、画面にメールとログアウトボタンが出ること。
3. 許可外アカウントで拒否されること。
4. AI先生、練習計算、提出が動くこと。
5. ログアウト後のAPIアクセスが401になること。別アカウントから他人の会話を参照できないこと。
6. 再起動後に再ログインを求められること。

Googleログインは通常のChrome等で確認する。埋め込みブラウザーではGoogleがログインを拒否する場合がある。`redirect_uri_mismatch`はGoogle登録URLとAPP_URL＋`/api/auth/callback`の違いを確認する。

## ローカルで認証を試す

既存`.env`のAPIキーは保持したまま、`.env.example`を参考に認証設定を追加する。

```dotenv
AUTH_ENABLED=true
APP_URL=http://127.0.0.1:3000
GOOGLE_CLIENT_ID=開発用クライアントID
GOOGLE_CLIENT_SECRET=開発用シークレット
SESSION_SECRET=32文字以上のランダム値
ALLOWED_EMAILS=自分のメールアドレス
```

`npm run dev`で起動する。ローカル認証なしで従来の画面を試す場合だけ`AUTH_ENABLED=false`にする。公開時は必ず`production`＋認証有効で起動する。

## 検証状況と限界

2026年10月18日：更新した固定依存関係で22件のAPIテスト、本番ビルド、型チェックが成功。npm auditと固定Python依存関係のpip-auditは既知の脆弱性0件。Next.js 15.5.28、PostCSS 8.5.30（override）、FastAPI／Starlette等を監査結果に合わせて更新した。

2026年10月22日：Node.jsの10月21日セキュリティ更新に対応し、Dockerの両ステージを22.23.4へ固定した。既存サービスへの適用には新しいコミットの再デプロイが必要。[更新内容と確認手順](NODE_SECURITY.md)を参照。

ローカルのWeb中継経由で、匿名`/api/health`の401、`/api/ready`の200を確認。Googleの公開メタデータを取得してログイン開始の302、state・nonce・PKCE S256、OAuth用Cookieの中継まで確認した。ログイン画面は[スクリーンショット](../verification/screenshots/google-login.png)に保存。

認証の自動テストはGoogle応答を模擬し、許可／拒否、期限切れ、セッション偽造、Origin、ログアウト失効、会話分離、本番設定の不足、Authlibの不正state拒否を確認する。Googleクライアントの実値とRenderのサービスが未設定のため、実際のGoogleログインとRender上の動作は設定後の確認が必要。Dockerがない開発環境ではコンテナビルドの確認もRender側で行う。

## 公式資料

- [GoogleのAudience設定](https://support.google.com/cloud/answer/15549945?hl=en)
- [Google Web Server OAuth](https://developers.google.com/identity/protocols/oauth2/web-server)
- [Authlib Web Clients](https://docs.authlib.org/en/latest/oauth2/client/web/)
- [Render Docker](https://render.com/docs/docker)
- [Render環境変数](https://render.com/docs/configure-environment-variables)

音声モデル・声の環境変数は[READMEの音声会話](../../README.md#音声会話)を参照する。`websockets` を含む更新後の依存でビルドし、HTTPS下のマイク許可、音声送受信、ログアウト時の停止を確認する。
