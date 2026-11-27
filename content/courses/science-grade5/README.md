# 小学5年生の理科教材

全10単元・40Unitを公開。各単元はIntroduction、４Unit、練習12問、最終UnitのAI添削付き文章題を含む。発展説明は原理への問い・考察・答えを明示する。

- A：`dissolving`、`pendulum`、`electromagnet`
- B：`germination`、`flowers`、`fish`、`human-birth`
- C：`running-water`、`weather`、`typhoon`

各教材は `science-grade5-<slug>/v1/course.json`。`furtherReading.sections` の `title` は問い、`text` は考察、`conclusion` は問いへの答え。B・Cの `visual.options` は観察条件・段階と説明を定義し、対応するSVGを画面で描く。架空の観察モデルを実測・現在の気象情報として扱わない。

まとめは `content/reviews/science-grade5.json`（A30問）、`science-grade5-B.json`（B40問）、`science-grade5-C.json`（C30問）。文章題の評価資料は `content/server-only/assessments/science-grade5/v1/writing.json` に分離する。通常のAI質問には公開本文・発展説明のみ渡し、選択問題・答案・記述課題・評価資料は渡さない。

[全単元の構成](../../../docs/curriculum/grade5/science/README.md)、[教材配置ルール](../../../docs/common/CONTENT_STRUCTURE.md)、[B・Cの教材設計](../../../docs/curriculum/grade5/science/LIFE_EARTH_COURSES.md)を参照。
