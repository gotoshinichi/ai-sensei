# 教材ファイルの共通配置ルール

更新日：2026年11月21日

## 学年・科目別の階層

公開教材は `content/courses/<科目>-grade<学年>/<教材パッケージ>/<版>/` に配置する。`content/courses/` 直下に単元ごとの教材パッケージを追加しない。

```text
content/courses/
├─ math-grade5/
│  └─ math-grade5/
│     └─ v1/courses.json
├─ math-grade6/
│  ├─ math-grade6-circle/v1/course.json
│  ├─ math-grade6-fractions/
│  │  ├─ v1/course.json
│  │  └─ v2/course.json
│  ├─ math-grade6-equations/v1/course.json
│  ├─ …（既存の算数教材）
│  └─ math-statistics-upper-elementary/v1/
│     ├─ course.json
│     ├─ intro/             # 既存の配置枠
│     └─ unit-01/… ～ unit-08/…
├─ science-grade5/
│  ├─ science-grade5-dissolving/v1/course.json
│  ├─ science-grade5-pendulum/v1/course.json
│  ├─ science-grade5-electromagnet/v1/course.json
│  └─ …（B・Cの７単元も同じ構成）
└─ science-grade6/
   ├─ science-grade6-combustion/v1/course.json
   ├─ science-grade6-solutions/v1/course.json
   ├─ …（既存の理科教材）
   └─ science-grade6-moon/v1/course.json
```

一段目は対象学年・科目の分類、二段目は教材パッケージ、三段目は版とする。既存の教材パッケージ名・版・ファイル名は維持する。新規の単元別パッケージは `math-grade5-<topic>`、`science-grade5-<topic>` など対象学年・科目がわかる名前にする。

5年生算数は現在、複数単元を一つの `courses.json` にまとめている。そのため既存パッケージ名 `math-grade5` を残し、分類フォルダと同名の `math-grade5/math-grade5/v1/courses.json` に置く。今回、単元別のJSON分割は行わない。

統計教材のパッケージ名 `math-statistics-upper-elementary` は互換性のため維持し、現在提供している6年生算数の分類 `math-grade6/` に置く。5年生理科は全10単元を単元別のJSONに配置し、画面とAPIで共有する。B・Cも４Unitずつの教材を公開済み。

## 読み込みと互換性

画面とPython APIは同じ公開教材JSONを参照する。移動時にはWebのimport、APIの読込パス（動的なパス生成を含む）、テスト、スクリプト、資料中のパスを同時に更新する。旧配置にコピーや互換用リンクを残して正本を二重化しない。

フォルダ分類と教材のIDは別の情報である。今回の整理ではJSONの内容、教材ID、topic、版、学年・科目の会話境界、画面URL、APIエンドポイントを変更しない。AIの教材選択には引き続き許可された学年・科目・topicの対応を使用する。

以下は用途が異なるため、この階層へ移さない。

- `content/reviews/`：分野別のまとめ練習。
- `content/workbooks/`：教科を組み合わせた問題集。
- `content/server-only/`：採点・評価用資料。画面から読み込まない。

教材本文の書式は[Markdown記法ガイド](CONTENT_MARKDOWN.md)、教材の階層と学習段階は[共通カリキュラム構成](CURRICULUM_FORMAT.md)、ページとアプリの配置は[サイト構造](SITE_STRUCTURE.md)を参照する。
