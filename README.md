# まなびのアトリエ / AI Sensei

小学校高学年向け「データ探偵になろう」のプロトタイプです。Googleログインとメール許可リストを使用するRender限定公開に対応します。[公開手順](docs/RENDER_DEPLOY.md)を参照してください。

## 起動

Node.js 22.23.4（またはそれ以降の22系修正版）とPython 3.11以上を使用します。Node.js 20系は使用できません。[セキュリティ更新・ローカル更新手順](docs/NODE_SECURITY.md)を参照してください。プロジェクトのルートで実行します。Python依存関係は仮想環境へ導入します。

```powershell
npm ci --prefix apps/web
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r apps/api/requirements.txt
$env:PYTHON = (Resolve-Path .\.venv\Scripts\python.exe).Path
npm run dev
```

[http://127.0.0.1:3000](http://127.0.0.1:3000)を開きます。Webは3000番、Python APIは8000番を使用します。終了は起動したターミナルでCtrl+C。Python実行ファイルを変更する場合はPYTHON環境変数を指定してください。

## 試せる流れ

1. ホームでIntroduction＋8ユニットの全体像を見る。
2. 「学びをはじめる」でIntroductionを読む。
3. Unit 1の「さわってみよう」で5人の積み木の数を変更し、平均・中央値・最頻値を確認する。
4. 「同じ数にならす」で平均の意味を視覚的に確認する。
5. 「先生に聞く」で、科目全体・現在のUnit・直近の会話を踏まえたAI先生に質問する。
6. 「たしかめよう」で計算の答えと考え方を送り、結果・再挑戦・次のユニットへの流れを見る。

Unit 2〜8は短い教材と練習のプレビューです。Unit 6〜8ではヒストグラムと度数表も確認できます。正式な課題はUnit 1のみです。

## 今回の実装範囲

- Next.js／Reactのホーム、レスポンシブ学習画面、チャット、練習、提出・結果表示。
- FastAPIで統計計算、Unit 1の計算採点、OpenAI APIによる質問対応。
- 記述にはデモコメントのみを返し、採点済みとは扱いません。
- Google認証・メール許可リストに対応。DBなし。進捗は画面のメモリのみ。AIの会話はログインセッション・Unitごとに一時保存し、無操作30分またはサーバー再起動で消えます。再読み込み後は新しい会話になります。
- ローカルの認証なしモードと、認証必須の限定公開モード。架空データによる開発者の体験用です。

**AI先生は実際のOpenAI APIを使用します。** ルートの`.env`に`OPENAI_API_KEY`を設定してください。初期モデルは`gpt-4.1-mini`、`OPENAI_MODEL_CHAT`で変更できます。API利用料が発生します。キーを画面へ渡すことはありません。既存の`.env`はそのまま利用します。

画面確認のみなら`AI_MODE=mock`を明示して再起動してください。キー未設定・認証失敗時にデモへ自動で切り替えることはありません。記述式の採点コメントは引き続きデモです。

[AI先生のプロンプト設計・学習者データへの拡張](docs/AI_TEACHER.md)に構成・制限・実API評価の方法をまとめています。

## 確認コマンド

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s apps/api/tests
npm run build
```

npm run buildはWebの型チェックと本番ビルドです。DBは未実装です。公開用の起動はDocker経由のscripts/start.mjsを使用します。

## 資料と構成

- [全体計画](PROJECT_PLAN.md)
- [システム設計](docs/SYSTEM_DESIGN.md)
- apps/web/：画面とAPI中継。公開教材はcontent/courses/math-statistics-upper-elementary/v1/course.jsonをAIと共有。
- apps/api/：Python APIと計算テスト。
- content/：後続段階で教材ファイルを分離するための配置先。
- scripts/dev.mjs：WebとAPIを同時起動。

.envはGit対象外です。既存ファイルは上書きせず、秘密値のない.env.exampleのみを共有します。ロックファイルはGit管理します。
