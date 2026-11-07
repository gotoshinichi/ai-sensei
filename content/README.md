# 教材の配置

> AI用教材の今後の対応：教材レジストリで対象学年・科目・単元・版・Unitの対応を明示し、[情報分離方針](../docs/common/SYSTEM_DESIGN.md#最重要方針生徒先生ごとの情報分離)に従って選択する。既存のcourseパスをそのまま科目の境界とみなさない。本人の学年・履修情報は取得せず、音声にも同じ教材範囲を使う。音声会話は[実装方針](../docs/common/AI_TEACHER.md)に記載。

最初の科目IDは`math-statistics-upper-elementary`、初期教材版は`v1`とします。`courses/math-statistics-upper-elementary/v1/course.json`にカリキュラム・科目・Introduction〜Unit 8の公開教材をまとめ、画面とAIで共有しています。個別ユニットの詳細な教材は今後拡充します。

- `courses/math-statistics-upper-elementary/v1/`：科目のメタデータとIntroduction・Unit 1〜8。各フォルダに教材本文、目標、reading materials、公開問題データを配置する予定です。
- `server-only/assessments/math-statistics-upper-elementary/v1/`：正答、数値判定ルール、採点専用ルーブリック・回答例。
- `server-only/evaluation-fixtures/math-statistics-upper-elementary/v1/`：架空の標準答案と人による期待評価。

公開教材JSONはWeb画面とPython APIの双方が読み取ります。採点専用資料はPython APIのみが読み取る設計です。`content/`を丸ごと静的配信したり、Next.jsの`public/`にコピーしたりしません。APIが許可した公開フィールドだけをWeb画面へ返します。

`server-only`はブラウザへ配信しないという意味です。Gitリポジトリを公開すればファイル自体は読めるため、評価問題を非公開にする必要がある運用ではリポジトリも非公開にするか、教材の管理場所を分離します。APIキー・実際の児童の答案や会話はここに置きません。

小学6年生理科「物の燃え方と空気」は `courses/science-grade6-combustion/v1/course.json` に配置。画面と理科AIが同じ本文を参照します。公開の練習問題は画面で答え合わせし、AI文脈からquestionsを除外します。[教材設計](../docs/curriculum/grade6/science/README.md)を参照してください。

小学6年生理科「水よう液の性質」は `courses/science-grade6-solutions/v1/course.json`。Introduction＋6 Units、参考欄・観察資料を画面とAIで共有し、正答・記述例はAI文脈から除外します。

B生命は `science-grade6-plants` / `science-grade6-body` / `science-grade6-ecosystem` / `science-grade6-nature` の各 `v1/course.json`。各4 Units・16問、本文と操作・参考を共有しquestionsはAIから除外。まとめ40問は `reviews/science-grade6.json` のdomain B。[教材設計](../docs/curriculum/grade6/science/LIFE_COURSES.md)を参照。
