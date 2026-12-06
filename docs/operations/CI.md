# GitHub ActionsによるCI

`.github/workflows/ci.yml` は、`main` 宛てのプルリクエスト、その更新、`main` へのpush、Actions画面からの手動実行で動く。本番デプロイは実行しない。

## 検査内容

- Web tests and build：`.nvmrc` のNode.js、`npm ci`、Node.jsバージョン検査のテスト、`apps/web/tests` のテスト、本番ビルド（型検査を含む）。
- API tests：Python 3.11、固定依存関係の導入と整合性検査、APIのunittest。暗号化ログのNode.js復号テストも実行する。
- Docker build：Renderで使うDockerfileのビルド。イメージの公開やコンテナの本番起動は行わない。
- CI required：上記3ジョブのすべてが成功した場合だけ成功する。失敗・キャンセル・スキップは合格扱いにしない。

外部APIの応答はテスト内で模擬する。OpenAI・Google・GCS・RenderのSecrets登録は不要。CIの権限はリポジトリの読み取りのみ。ブラウザー操作、実際のGoogleログイン、AI回答品質、音声、GCSへの実送信は別途確認する。

## GitHub側の初期設定

1. リポジトリのSettings → Actions → GeneralでActionsを有効にする。利用Actionを制限する場合はGitHub公式の`actions/checkout`、`actions/setup-node`、`actions/setup-python`を許可する。組織の制限がある場合は管理者による許可が必要。
2. Workflow permissionsは読み取りでよい。PR作成・承認の許可は不要。
3. このワークフローを含むブランチをpushし、`main` 宛てのPRを作成する。ActionsまたはPRのChecksで初回の結果を確認する。手動実行ボタンはワークフローがデフォルトブランチに入った後に利用する。
4. Settings → Branchesの保護ルールで`main`を対象に、Require a pull request before merging、Require status checks to pass before mergingを有効にする。必須チェックは`CI required`を選択する（初回実行後に検索可能）。Require branches to be up to date before mergingも推奨する。
5. 一人で開発する場合、他者による承認の必須化は設定しなくてよい。管理者による迂回も防ぐ場合はDo not allow bypassing the above settingsを有効にする。

保護ブランチは公開リポジトリではFreeでも利用できるが、非公開リポジトリでは個人所有ならPro、組織所有ならTeam等の対応プランが必要。保護設定が利用できなくても、CI自体を実行して結果を確認する運用は可能。Actionsの利用枠・予算はアカウントまたは組織のBillingで確認する。

## Renderとの関係

CIを追加するだけでは、既存のRender自動デプロイは止まらない。手動公開を維持する場合、RenderのSettings → Auto-DeployをOffにし、公開対象コミットのCI成功を確認してから手動デプロイする。On CommitのままではCIの完了前に公開される可能性がある。

将来自動公開する場合はAfter CI Checks Passを使う。現在は再デプロイでログアウトと会話の消失が起こるため、公開時刻に注意する。

## 参考

- [GitHub Actionsの設定](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository)
- [保護ブランチ](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)
- [Renderのデプロイ設定](https://render.com/docs/deploys)
