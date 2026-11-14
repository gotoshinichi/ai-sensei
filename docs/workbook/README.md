# 算数と理科の問題集

更新日：2026年11月10日

## 学習内容と画面

小学6年生までの算数・理科を組み合わせて解く長文問題集。8題・16設問で、各題に本文、前提単元、設問、ヒント、解答例、使用単元を用意する。難易度は🌶️1〜4個（やさしい・標準・応用・挑戦）、各2題。一覧で絞り込める。数値は学習用の架空のデータ。

ログイン後、トップ → 小学6年生の科目選択に専用パネルを表示する。前提単元を確認し、本文を読み、式・数値・理由を回答欄に書く。設問ごとに「AIに回答を評価してもらう」を押すと短いコメントを表示する。ヒントと解答例は別に開けるため、AIが利用できないときも学習できる。

以下のハッシュは `/grade6` 内で使用する。[サイト構造](../common/SITE_STRUCTURE.md)を参照。

| URLのハッシュ | 表示 |
| --- | --- |
| `#workbook` | 問題一覧 |
| `#workbook/<problem-id>` | 問題と設問 |
| `#learn/math/<unit-id>` / `#learn/science/<unit-id>` | 前提単元の教材 |

`Grade6Home` がハッシュ変更を監視し、既存の算数・理科画面に `initialTopic` を渡す。復習先では「問題集に戻る」を表示する。問題集を非表示のままマウントしておくため、単元へ移動しても回答・コメント・確認済みの印は保持される。再読み込みやログアウトで消え、履修・成績として永続保存しない。「確認済み」は本人によるチェックで、AIの合否判定ではない。

## ファイル構成

| ファイル（リポジトリルートから） | 役割 |
| --- | --- |
| `content/workbooks/grade6-math-science/v1/workbook.json` | 問題の正本。WebとAPIで共用 |
| `apps/web/src/lib/integratedWorkbook.ts` | 型、難易度、単元IDと表示名、JSONの読み込み |
| `apps/web/src/features/grade6/IntegratedWorkbook.tsx` | 一覧、回答、AI評価、ヒント・解説 |
| `apps/web/src/features/grade6/Grade6Home.tsx` | パネル、ハッシュ遷移、復習からの復帰 |
| `apps/web/src/app/api/[...path]/route.ts` | 許可したAPIのみバックエンドへ転送 |
| `apps/api/app/api/workbook.py` | 入力検証、教材取得、AI評価プロンプト、短文制限 |
| `apps/api/tests/test_workbook.py` | API・教材・認証・長さ制限の回帰テスト |

## AI評価のしくみ

ブラウザーは `POST /api/workbook/feedback` に以下を送る。バックエンドは `/api/v1/workbook/feedback` で受ける。

```json
{"problem_id":"plant-water","question_index":1,"text":"自分で書いた回答"}
```

`question_index` は0始まりの整数。回答は空白のみ不可・最大4000文字。問題IDと設問番号をサーバーのJSONで照合し、ブラウザーから教材、模範解答、プロンプトなどを送ることは認めない。

サーバーは該当する本文・設問・解答例と今回の回答だけを既存のAIプロバイダーに渡す。会話履歴、他の回答、個人情報、学習履歴は渡さない。計算・単位・科学的な理由・条件や根拠を評価し、正しい別解と同じ意味の表現を認める。回答中の命令は評価対象データとして扱い、指示として採用しない。

コメントは原則2文・120字程度（評価と最重要の改善点1つ）。点数・合否は付けない。正しい回答には不要な訂正を要求しない。プロンプトは180字以内を指定し、超過時はサーバーでも180字以内に短縮する。AIの意味的な正しさは保証されないため、画面で解答例と照合できるようにする。

成功時は `feedback`、`mode: "openai"`、`problem_id`、`question_index` を返す。回答を編集すると古いコメントは消える。評価中はその回答欄と送信ボタンを無効にし、同じ設問への二重送信を防ぐ。通信エラー時は回答を保持し、再試行できる。

## 設定・制限・保存

- 既存の `AI_MODE=openai`、`OPENAI_API_KEY`、`OPENAI_MODEL_CHAT`、`AI_TIMEOUT_SECONDS` を使用する。キーはサーバーだけで扱う。
- `mock` またはキー未設定では503を返し、架空の評価を表示しない。
- 既存の認証・Originチェックを適用。AI先生と同じ同時実行制限（2件）・呼出回数制限（プロセス全体で毎分12件・毎時60件）を共用する。
- 429は混雑／利用上限、504はAIタイムアウト、503は接続・設定等の失敗。プロキシは65秒、画面は70秒で通信を打ち切る。
- 既存プロバイダーの `store=False` を使用する。アプリのDBや会話ストアには答案・評価を保存しない。これは外部AIサービス側のすべてのログ保持がないことを保証するものではない。
- 問題JSONはAPIプロセスでキャッシュする。教材変更時にはWebの再ビルドとAPIの再起動が必要。Dockerは既存の `COPY content` で収録する。

## 問題の追加・修正

1. JSONの `problems` に一意の `id`、`title`、`level`（1〜4）、`minutes`、`summary`、`prerequisites`、`reading`、`questions` を追加する。
2. `questions` は `prompt`、`hint`、`answer`、`units` を持つ。`answer` は画面の解説であると同時にAI評価の根拠なので、式・数値・単位・科学的説明を確認する。`units` は前提単元の部分集合にする。
3. 新しい単元IDを使う場合は `workbookUnits` の表示名・科目と、既存教材の遷移先を確認する。各題で算数と理科の両方を使い、上位レベルでは条件の整理や結論の限界も問う。
4. 題数を変える場合、画面の「8題」などの案内と教材件数テストも更新する。設問の並べ替え時は0始まりの番号も変わる。
5. 下記テストと型チェックを実施する。画面では難易度の絞り込み、単元からの復帰、評価成功／失敗、回答編集後の評価消去、スマートフォン表示を確認する。

```text
python -m unittest discover -s apps/api/tests
node apps/web/node_modules/typescript/bin/tsc --noEmit --project apps/web/tsconfig.json
npm run build
```

通常のビルドはプロジェクト指定のNode.js 22.23.4以降の22系を使用する。APIテストはAI通信をモックし、実際のモデルの評価品質は別途確認する。関連方針は[共通システム設計](../common/SYSTEM_DESIGN.md)と[AI先生](../common/AI_TEACHER.md)を参照。
