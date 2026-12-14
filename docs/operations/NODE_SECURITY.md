# Node.js セキュリティ更新（2026-10-22）

## 確認した公式情報

- [2026年10月21日のセキュリティ告知](https://nodejs.org/en/blog/vulnerability/october-2026-security-releases)
- [Node.js 22.23.4 リリース](https://nodejs.org/en/blog/release/v22.23.4)
- [サポート状況](https://nodejs.org/en/about/previous-releases)

Brotliデコーダの境界外書き込み（CVE-2026-111497）、DNS入力検証、TLS検証などに修正が公開された。公開環境の22系を維持して22.23.4へ更新する。ローカルで見つかった20.17.0はサポート終了済みであり、使用しない。npmパッケージだけを更新してもNode.js本体の対策にはならない。

## リポジトリの変更

- Dockerfileのビルド用・実行用イメージを `node:22.23.4-bookworm-slim` に固定。
- `.nvmrc` / `.node-version` に22.23.4を指定。
- package.jsonのenginesを `>=22.23.4 <23` に設定。
- 開発起動・ビルド・本番起動でNode.jsのバージョンを検査。未修正版や未検証の別メジャー版では停止する。
- 22.23.4は今回の修正版であり、将来も安全という意味ではない。以後の告知に合わせてDockerfile、バージョンファイル、engines、チェック処理とテストをまとめて更新する。

## ローカル開発の起動

プロジェクトのルートで `npm run dev` を実行すると、`.nvmrc` に対応する `.local/node-<バージョン>/node.exe`（Windows）があれば、WebサーバーはそのNode.jsで起動する。ローカル実行ファイルがなければ現在のNode.jsを検査し、対応範囲外なら停止する。制限は緩和しない。

Pythonも `.venv` を自動選択する。明示した `PYTHON` 環境変数は優先されるため、古い指定が残っている場合は `Remove-Item Env:PYTHON -ErrorAction SilentlyContinue` で解除できる。すべてのローカルパスはスクリプトの場所から解決する。

`npm run dev -- --check` で選択するNode.jsとPythonを、サーバーを起動せずに確認できる。この自動選択はルートの開発起動用であり、インストール・ビルド・本番起動では以下の環境設定が必要。

## ローカルで使用する

通常は公式リリースページから22.23.4以降の22系を導入し、ターミナルを開き直して `node --version` を確認する。今回、システム全体のNode.jsは変更していない。

この作業環境には、公式SHA256と一致することを確認した22.23.4の実行ファイルを `.local/node-22.23.4/node.exe` に用意した。このフォルダはGitにもDockerにも含めない。現在のPCでは、プロジェクトのルートのPowerShellで以下を実行すれば、そのターミナルから修正版を使える。

```powershell
$env:PATH = (Resolve-Path '.local/node-22.23.4').Path + ';' + $env:PATH
node --version
npm run dev
```

新しいターミナルでは再設定が必要。他のPCではこの実行ファイルは共有されないため、先に公式版を導入する。

## Renderへの反映

1. 変更をGitHubのデプロイ対象ブランチへ反映する。
2. Renderで新しいコミットをデプロイする。必要なら「Clear build cache & deploy」を使用する。
3. ビルドログ・起動ログの `Node.js 22.23.4: runtime version check passed.` を確認する。
4. `/api/ready`、Googleログイン、教材表示、AI先生への質問を確認する。

このサービスはDocker方式なので、Node.jsはDockerfileで決まる。RenderのNODE_VERSION設定だけでは今回の修正を適用できない。既存の稼働コンテナは再デプロイまで更新されない。

## 確認結果と限界

- 公式ダウンロードのSHA256検証に成功し、22.23.4で本番ビルド・型チェックと11テスト（学習画面・採点10件、バージョン境界1件）が成功。
- Docker Hub公式nodeリポジトリで `22.23.4-bookworm-slim` の公開を確認。
- Node.js 20.17.0を起動チェックが拒否することを確認。
- npm audit CLIは証明書チェーンのエラーで完了できなかった。証明書検証を無効にせず、Windows標準TLS検証を使用するPowerShellからnpm公式Bulk Advisory APIへロックファイル内のパッケージ名・バージョンを照会し、応答は空（既知の該当アドバイザリなし）。これはnpm audit全処理やOS・Python・Node本体の監査を代替するものではない。
- 本番の再デプロイと実際のGoogleログイン・AI応答の確認は未実施。DockerがこのPCにないため、コンテナ全体のビルドは未実施。
