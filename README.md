# まなびのアトリエ / AI Sensei

本サイトは、訪問者が自ら思考し、自分で「わかった」と実感できる学びを目指します。参考情報を豊かにし、自然な学習の流れから探究へ進める内容とデザインを大切にします。[学習体験の全体ポリシー](docs/common/LEARNING_POLICY.md)を、教材・画面・AI先生の共通の設計指針とします。


2026年11月15日：ログイン後のトップは学年選択です。小学5年生（算数21単元・教材と練習）と小学6年生（既存教材）のページを分け、各ページ内をSPAとしています。[サイト構造とフォルダ配置](docs/common/SITE_STRUCTURE.md)を参照してください。


## 現行の開発方針（2026年10月31日）

認証に必要な情報だけを管理し、履修・成績・追加プロフィールの蓄積は行いません。AI先生は科目担当のみとし、ユーザー×教材の対象学年×科目で分離します。担任は現段階の対象外です。音声会話（録音→文字確認→既存チャット→読み上げ）を実装しました。マイク入力は最大60秒で、質問の送信と読み上げは利用者が操作します。会話は一時保持し、学習履歴へ転用しません。詳細は[全体計画](PROJECT_PLAN.md)と[AI先生の設計](docs/common/AI_TEACHER.md)を参照してください。


小学校高学年向け「データ探偵になろう」のプロトタイプです。Googleログインとメール許可リストを使用するRender限定公開に対応します。[公開手順](docs/operations/RENDER_DEPLOY.md)を参照してください。

## 起動

Node.js 22.23.4（またはそれ以降の22系修正版）とPython 3.11以上を使用します。Node.js 20系は使用できません。[セキュリティ更新・ローカル更新手順](docs/operations/NODE_SECURITY.md)を参照してください。プロジェクトのルートで実行します。Python依存関係は仮想環境へ導入します。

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

[AI先生の分離・情報最小化・音声会話の実装方針](docs/common/AI_TEACHER.md)に構成・制限・実API評価の方法をまとめています。

## 確認コマンド

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s apps/api/tests
npm run build
```

npm run buildはWebの型チェックと本番ビルドです。DBは未実装です。公開用の起動はDocker経由のscripts/start.mjsを使用します。

## 資料と構成

資料の入口は[ドキュメント一覧](docs/README.md)です。共通仕様は `docs/common/`、小学6年生算数は `docs/curriculum/grade6/math/`、運用は `docs/operations/`、検証記録は `docs/verification/` にまとめています。

- [全体計画](PROJECT_PLAN.md)
- [システム設計](docs/common/SYSTEM_DESIGN.md)
- apps/web/：画面とAPI中継。公開教材はcontent/courses/math-grade6/math-statistics-upper-elementary/v1/course.jsonをAIと共有。
- apps/api/：Python APIと計算テスト。
- content/：後続段階で教材ファイルを分離するための配置先。
- scripts/dev.mjs：WebとAPIを同時起動。

.envはGit対象外です。既存ファイルは上書きせず、秘密値のない.env.exampleのみを共有します。ロックファイルはGit管理します。

## 評価用チャットログ

評価用のチャットログを残す場合は、[暗号化ログのGCS運用手順](docs/operations/CHAT_LOGS_GCS.md)を参照してください。`GCS_LOG_BUCKET_NAME`、`LOG_PUBLIC_KEY_PATH`、`LOG_KEY_ID`、`GOOGLE_APPLICATION_CREDENTIALS`を設定すると、確定した質問・回答を暗号化して保存します。無料Renderでの保存欠落の可能性と、会話リセットでは評価ログが削除されない点も説明しています。

## 音声会話

`AI_MODE=openai` と既存の `OPENAI_API_KEY` を使用します。`.env`は自動変更しません。追加設定の例は `.env.example` にあります。

- `OPENAI_MODEL_TRANSCRIBE`：初期値 `gpt-transcribe`。録音の文字起こし用。
- `OPENAI_MODEL_SPEECH`：初期値 `gpt-realtime-2.1-mini`。回答ごとに独立したサーバー側Realtime接続で読み上げ用音声を生成。
- `OPENAI_SPEECH_VOICE`：初期値 `marin`。

Python依存に `websockets` を追加したため、既存環境でも `pip install -r apps/api/requirements.txt` を実行してください。音声は `mock` モードでは無効です。マイクはHTTPSまたはlocalhost上で利用し、ブラウザの許可が必要です。読み上げは最新の回答が対象で、音声ファイルは保存しません。API側のモデル利用権限・料金・保持条件は運用環境で確認してください。

ブラウザ回帰テストは、Webを `127.0.0.1:3100` で起動し、PlaywrightとChromiumが導入されたPythonで `python scripts/test_voice_ui.py` を実行します。架空マイクとモックAPIだけを使い、実際の音声を外部へ送りません。実端末のマイク・日本語認識品質・実API接続は別途確認が必要です。

## 理科：物の燃え方と空気

科目選択 → 理科 → 物の燃え方と空気から、Introduction＋5 Unitsを学べます。炎と空気の流れのアニメーション、空気の100マス図、燃焼前後の測定例・石灰水の図、20問の練習、最後の説明問題を用意しています。理科のAI先生は算数とは別の会話範囲です。[教材の設計](docs/curriculum/grade6/science/README.md)を参照してください。

## 理科：水よう液の性質

科目選択 → 理科 → 水よう液の性質から、Introduction＋6 Unitsを学べます。蒸発、炭酸水、リトマス紙、金属との反応、溶解と化学反応の比較、A・B・Cに共通する4種類の実験と結果一覧からの説明を扱います。24問の練習と参考欄、理科AIを利用できます。[教材の設計](docs/curriculum/grade6/science/SOLUTIONS_COURSE.md)を参照してください。

### 理科：電気の利用

科目選択 → 理科 → 電気の利用から、Introduction＋6 Unitsを学べます。発電・蓄電・光や音などへの変換・豆電球とLEDの比較・センサーと条件分岐・まとめ設計を扱い、24問と記述問題を用意しています。図の数値は明示した学習モデルです。[教材の設計](docs/curriculum/grade6/science/ELECTRICITY_COURSE.md)を参照してください。
