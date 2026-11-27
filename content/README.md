# 教材の配置

公開教材は `courses/` の下を `math-grade5/`・`math-grade6/`・`science-grade5/`・`science-grade6/` に分類し、その下に教材パッケージと版を置く。配置の正本は[教材ファイルの共通配置ルール](../docs/common/CONTENT_STRUCTURE.md)。

> AI用教材の今後の対応：教材レジストリで対象学年・科目・単元・版・Unitの対応を明示し、[情報分離方針](../docs/common/SYSTEM_DESIGN.md#最重要方針生徒先生ごとの情報分離)に従って選択する。既存のcourseパスをそのまま科目の境界とみなさない。本人の学年・履修情報は取得せず、音声にも同じ教材範囲を使う。音声会話は[実装方針](../docs/common/AI_TEACHER.md)に記載。

最初の科目IDは`math-statistics-upper-elementary`、初期教材版は`v1`とします。`courses/math-grade6/math-statistics-upper-elementary/v1/course.json`にカリキュラム・科目・Introduction〜Unit 8の公開教材をまとめ、画面とAIで共有しています。個別ユニットの詳細な教材は今後拡充します。

- `courses/math-grade6/math-statistics-upper-elementary/v1/`：科目のメタデータとIntroduction・Unit 1〜8。各フォルダに教材本文、目標、reading materials、公開問題データを配置する予定です。
- `server-only/assessments/math-statistics-upper-elementary/v1/`：正答、数値判定ルール、採点専用ルーブリック・回答例。
- `server-only/evaluation-fixtures/math-statistics-upper-elementary/v1/`：架空の標準答案と人による期待評価。

公開教材JSONはWeb画面とPython APIの双方が読み取ります。採点専用資料はPython APIのみが読み取る設計です。`content/`を丸ごと静的配信したり、Next.jsの`public/`にコピーしたりしません。APIが許可した公開フィールドだけをWeb画面へ返します。

`server-only`はブラウザへ配信しないという意味です。Gitリポジトリを公開すればファイル自体は読めるため、評価問題を非公開にする必要がある運用ではリポジトリも非公開にするか、教材の管理場所を分離します。APIキー・実際の児童の答案や会話はここに置きません。

## 小学6年生理科

A・B・Cの10単元は `courses/science-grade6/science-grade6-<topic>/v1/course.json` に配置する。topicはAが `combustion` / `solutions` / `lever` / `electricity`、Bが `plants` / `body` / `ecosystem` / `nature`、Cが `earth` / `moon`。

[理科の教材構成](../docs/curriculum/grade6/science/LESSON_FORMAT.md)に従い、表示は「読んでみよう（操作・観察を含む）→より深く学ぼう→練習問題」。単元の `lessonFormat` と各Unitの `furtherReading` を画面とAIで共有する。「より深く学ぼう」のAI stageは内部互換のため `reference` を維持する。

公開の練習問題は画面で答え合わせし、質問対応のAI文脈から `questions` や正答・記述例などを除外する。答案・操作値は自動送信しない。まとめ問題は `reviews/science-grade6.json` の各domain A・B・C。[理科資料一覧](../docs/curriculum/grade6/science/README.md)と[まとめ練習仕様](../docs/curriculum/grade6/science/DOMAIN_REVIEW.md)を参照する。

## 小学5年生算数

`courses/math-grade5/math-grade5/v1/courses.json` に21単元・63 Units、練習189問、分野まとめ63問を配置する。Introduction・本文・例題・操作仕様・問題は画面とPython APIで共有する。記述課題の本文は公開JSON、評価観点は `server-only/assessments/math-grade5/v1/writing.json` に分離する。

topicは`g5-*`、学年・科目は`grade5`／`math`。`app/ai/grade5_math.py`と公開先生カタログで許可された組だけを選ぶ。質問用文脈は問題・答案・評価観点を除外する。詳しくは[小5教材仕様](../docs/curriculum/grade5/math/LESSON_FORMAT.md)を参照。

## 小学5年生理科

全10単元・40 Unitsを `courses/science-grade5/science-grade5-<topic>/v1/course.json` に配置する。topicは `dissolving` / `pendulum` / `electromagnet` / `germination` / `flowers` / `fish` / `human-birth` / `running-water` / `weather` / `typhoon`。AI用topicは `g5-science-` 接頭辞を付け、`grade5/science` の許可された組のみ選択する。本文と発展説明を画面とAPIで共有し、選択問題・記述課題・評価資料は通常のAI質問用文脈から除外する。分野まとめは `reviews/science-grade5.json`、`reviews/science-grade5-B.json`、`reviews/science-grade5-C.json` の計100問。評価観点は `server-only/assessments/science-grade5/v1/writing.json`。[全単元の設計](../docs/curriculum/grade5/science/README.md)を参照。
