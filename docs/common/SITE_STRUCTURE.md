# サイト構造と学年別ページ

更新日：2026年11月15日

## ページ構成

ログイン後のトップで学年を選び、各学年のページ内をSPAとして利用する。Next.js App Routerで3つのURLを分ける。

| URL | 役割 |
| --- | --- |
| `/` | 小学5年生・小学6年生の入口 |
| `/grade5` | 5年生の科目選択、算数21単元・63 Units。理科Aの３単元・12 UnitsとB・Cの案内、問題集は準備中 |
| `/grade6` | 従来の算数・理科・算数と理科の問題集 |

学年ページの上部にはトップへ戻るリンクと別学年へのリンクを配置する。ページ間はNext.jsのLink、ページ内はハッシュとReactの状態で切り替える。

| ページ内のURL | 表示 |
| --- | --- |
| `/grade5#home`、`/grade6#home` | その学年の科目選択 |
| `/grade5#math` | 学習指導要領に基づく算数21単元と4分野のまとめ練習 |
| `/grade5#math/course/<topic>`、`/grade5#math/course/<topic>/unit/<番号>` | 小5算数のIntroductionとUnit（topicはg5-*） |
| `/grade5#math/review/<A〜D>` | 小5算数の分野別まとめ |
| `/grade5#science` | 理科３分野・10単元のメニュー（Aの３単元公開、B・Cは準備中） |
| `/grade5#science/course/<id>` | AのIntroduction、B・Cの単元案内 |
| `/grade5#science/course/<id>/unit/<1〜4>` | Aの各Unit（読む・より深く学ぼう・練習） |
| `/grade5#science/review/A` | A分野のまとめ30問 |
| `/grade5#workbook` | 問題集の準備中画面 |
| `/grade6#math/course/<topic>/unit/<番号>` | 参考教材からの直接リンク（fractions・circle・expressions・equations・wordproblems） |
| `/grade6#math`、`/grade6#science` | 既存の科目メニュー |
| `/grade6#workbook` | 問題集一覧 |
| `/grade6#workbook/<problem-id>` | 問題 |
| `/grade6#learn/math/<unit-id>`、`/grade6#learn/science/<unit-id>` | 問題集からの単元復習 |

ハッシュ遷移はブラウザーの戻る・進むに対応する。単元内のUnit・練習などの切り替えは従来どおりReactの状態で管理し、すべてをURL化してはいない。再読み込みではURLで示す入口に戻る。旧トップの `/#math`、`/#science`、`/#workbook`、`/#workbook/<problem-id>`、`/#learn/...`、`/#home` は同じハッシュの `/grade6` へ置き換える。

## フォルダ構成

教材ファイルは `content/courses/` の下を `math-grade5/`・`math-grade6/`・`science-grade5/`・`science-grade6/` に分け、その下へ既存の教材パッケージと版を配置する。詳細は[教材ファイルの共通配置ルール](CONTENT_STRUCTURE.md)を参照。

```text
apps/web/src/
├─ app/
│  ├─ layout.tsx              # 共通認証（AuthGate）・共通CSS・メタデータ
│  ├─ page.tsx                # 学年選択
│  ├─ grade5/page.tsx         # 5年生ルート・ページタイトル
│  ├─ grade6/page.tsx         # 6年生ルート・ページタイトル
│  └─ api/[...path]/route.ts  # 共通API中継
├─ features/
│  ├─ home/GradeSelection.tsx # 学年選択・旧ハッシュURLの引き継ぎ
│  ├─ grade5/
│  │  ├─ Grade5App.tsx      # 5年生SPA（科目選択とハッシュ制御）
│  │  ├─ ScienceCurriculum.tsx # 理科メニュー・単元案内
│  │  ├─ scienceTopics.ts  # 理科の単元定義（教材本文なし）
│  │  ├─ MathCurriculum.tsx # 算数単元メニュー・ハッシュ分岐
│  │  ├─ MathCourse.tsx     # 読む・操作・練習
│  │  ├─ MathLab.tsx        # 図・条件変更
│  │  └─ MathReview.tsx     # 分野別まとめ
│  └─ grade6/
│     ├─ Grade6App.tsx       # 既存統計画面を含む6年生SPA
│     ├─ Grade6Home.tsx      # 科目選択・ハッシュ制御
│     ├─ MathCurriculum.tsx  # 算数メニュー
│     ├─ ScienceCurriculum.tsx # 理科メニュー
│     └─ IntegratedWorkbook.tsx # 算数と理科の問題集
├─ components/              # 認証・学年ナビ・既存の教材部品・図・AIチャット
└─ lib/                     # 教材読込・計算・表示補助
```

ルートファイルはページの入口に限定し、学年固有の画面制御と科目メニューを `features/gradeN/` に置く。既存の教材部品は `components/` に残して参照する。このフォルダにある教材がすべて学年共通という意味ではなく、現行の教材は6年生用である。5年生の教材を追加する際は `features/grade5/` に実装し、両学年に共通する部品だけを `components/` で共有する。

教材JSONの正本は引き続き `content/courses/` と `content/workbooks/grade6-math-science/` に置く。APIも同じJSONを参照するため、今回の画面分離では教材ID・JSON・APIパスを変更しない。5年生の算数は `content/courses/math-grade5/math-grade5/v1/courses.json` を画面とAPIで共有する。小5算数のAI先生はgrade5/mathとして独立した範囲で提供する。

## 認証と状態

`app/layout.tsx` のAuthGateを3ページすべてに適用する。直接学年URLを開いても同じ認証確認を通る。API側の認証も従来どおり継続する。学年選択は利用者のプロフィールや所属学年として保存しない。

6年生の問題集から単元を復習する間は問題集をマウントしたまま非表示にし、回答や確認済みの印を保持する。学年ページを離れる、再読み込み、ログアウトでは画面内の状態を保持する保証はなく、成績・履修として永続化しない。AIの会話範囲は既存の教材学年・科目の仕様を継続する。

## 資料と確認

共通仕様は `docs/common/`、学年固有の資料は `docs/curriculum/gradeN/` に配置する。5年生の準備状況は[5年生の案内](../curriculum/grade5/README.md)、既存問題集は[問題集の仕様](../workbook/README.md)を参照。

`npm run build` で3ルートの生成と型を確認する。Webを3100番ポートで起動し、Playwrightを導入したPythonで `python scripts/test_grade_navigation_ui.py` を実行すると、共通認証・学年移動・準備中画面・既存教材と問題集の入口・旧URLの引き継ぎ・モバイル幅をモックAPIで確認できる。既存の科目別UIテストも開始URLを `/grade6` に更新済み。`SCIENCE_TEST_URL` を指定する場合も学年パスを含める。
