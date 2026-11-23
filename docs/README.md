# ドキュメント案内

更新日：2026年11月16日

## 配置

```text
docs/
├─ common/                       # 学年・科目をまたぐ共通仕様
│  ├─ LEARNING_POLICY.md          # 思考・探究・自分でわかる学習体験の全体方針
│  ├─ CONTENT_STRUCTURE.md        # 教材JSONの学年・科目別配置
│  ├─ CURRICULUM_FORMAT.md        # 教材の階層・Introduction・Unit・練習
│  ├─ LESSON_UI_FORMAT.md         # 共通デザイン、図、ナビゲーション
│  ├─ SITE_STRUCTURE.md           # URL・学年別SPA・フォルダ構成
│  ├─ SYSTEM_DESIGN.md            # システム設計・情報分離の正本
│  └─ AI_TEACHER.md               # AI先生、文字・音声、一時会話
├─ references/curriculum/elementary/ # 小学1〜6年の原典（common/全科目・math/算数・science/理科）
├─ curriculum/
│  ├─ grade5/                    # 5年生の算数教材・理科単元メニュー
│  └─ grade6/
│     ├─ math/                   # 算数のLESSON_FORMAT.mdと各単元
│     └─ science/                # 理科のLESSON_FORMAT.mdと各単元
├─ operations/                   # 公開・環境・セキュリティ更新
├─ workbook/                     # 算数と理科の問題集・AI記述評価
├─ verification/                 # 検証記録、評価JSON、screenshots/
└─ history/                      # 廃止済み仕様・旧計画
```

## まず読む資料

- [教材ファイルの共通配置ルール](common/CONTENT_STRUCTURE.md)：学年・科目 → 教材パッケージ → 版のフォルダ構成。

- [教材JSONのMarkdown記法](common/CONTENT_MARKDOWN.md)：太字・リンク・箇条書きの書き方と共通表示。

- [学習体験の全体ポリシー](common/LEARNING_POLICY.md)：思考を促す教材・デザイン、豊かな参考情報と探究の導線、自分で理解を確かめる体験。全学年・全科目の制作と改訂の判断基準。

- [学習指導要領の原典資料](references/curriculum/elementary/README.md)：全科目共通の本文と算数編・理科編解説。いずれも小学1〜6年共通。

- [サイト構造](common/SITE_STRUCTURE.md)：学年選択トップ、5年生・6年生のSPA、URLと実装フォルダ。
- [小学5年生の案内](curriculum/grade5/README.md)：算数21単元・63 Units・分野別まとめを実装。

- [算数と理科の問題集](workbook/README.md)：問題構成、単元リンク、短いAI評価、教材の追加手順。
- [全体計画](../PROJECT_PLAN.md)：現在の範囲と進め方。
- [共通カリキュラム構成](common/CURRICULUM_FORMAT.md)：新しい科目・単元を作る際の共通ルール。
- [教材画面の共通フォーマット](common/LESSON_UI_FORMAT.md)：共通デザイン、図、画面遷移、練習問題。
- [システム設計](common/SYSTEM_DESIGN.md)：情報分離方針の正本。
- [AI先生](common/AI_TEACHER.md)：科目担当、文字・音声、一時履歴、簡単な図解、公式Web参考情報、受入条件。
- [暗号化評価ログのGCS運用手順](operations/CHAT_LOGS_GCS.md)：無料Renderでの設定、保存確認、ローカル復号、欠落と保存期間の扱い。
- [AIチャット評価ログの比較検討](common/CHAT_LOGGING_PROPOSAL.md)：保存先と暗号化方式を検討した記録。
- [小学6年生算数の資料一覧](curriculum/grade6/math/README.md)：各単元の設計。
- [Render公開手順](operations/RENDER_DEPLOY.md)、[Node.jsセキュリティ更新](operations/NODE_SECURITY.md)。
- [プロトタイプ検証記録](verification/PROTOTYPE_STATUS.md)、[AI評価記録](verification/teacher-evaluation.json)。検証日・対象版の記録であり、現在の品質保証ではない。
- [廃止済みの旧計画](history/PROJECT_PLAN_2026-10-17.md)：現行要件として使用しない。

- [小学5年生理科の構成](curriculum/grade5/science/README.md)：３分野・10単元と原典との対応。A分野は３単元・12 Unitsを公開し、B・Cは教材準備中。

- [小学6年生理科の構成](curriculum/grade6/science/README.md)：A 物質とエネルギー・B 生命・C 地球と宇宙の単元一覧。
- [B生命の教材](curriculum/grade6/science/LIFE_COURSES.md)：4単元・16 Units、本文と操作を統合、図解の発展学習、まとめ練習40問。

- [算数の教材構成](curriculum/grade6/math/LESSON_FORMAT.md)：読む・操作・練習の構成、数式・分数表示。
- [理科の教材構成](curriculum/grade6/science/LESSON_FORMAT.md)：読む中に操作を統合し、より深く学ぼう・練習問題へ進む構成。
- [C 地球と宇宙の教材](curriculum/grade6/science/EARTH_SPACE_COURSES.md)：大地と月・太陽の設計。

## 新しい資料の置き方

全科目に適用するルールは `common/`、学年・科目固有の資料は `curriculum/gradeN/<subject>/` に置く。例えば小学6年生理科は `curriculum/grade6/science/` に作る。資料が必要になった時点でフォルダと案内を追加する。

共通ルールを単元ごとに複製せず、共通仕様へリンクする。科目固有の学習段階は各科目の `LESSON_FORMAT.md` を正本とし、単元資料はそこへリンクする。既存資料に残る過去の実装記録・変更履歴は、日付と現行方針を区別して読む。AI先生の境界や履修管理の可否は共通仕様を優先する。

Markdownリンクはそのファイルからの相対パス、コードや教材JSONのインラインパスはリポジトリルートからのパスとする。移動時はリンク、画像、スクリプトの出力先、構成図、READMEの案内を同時に更新する。教材JSON・プロンプトの配置は維持する。アプリの配置は[サイト構造](common/SITE_STRUCTURE.md)を参照する。
