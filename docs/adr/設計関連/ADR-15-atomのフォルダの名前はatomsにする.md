---
status: accepted
date: 2026-12-12
scope: client
decision-makers: zui
consulted: Claude
informed:
---

# atom のフォルダの名前は atoms にする

## 背景と課題 (Context and Problem Statement)

ライブラリ関連/ADR-10 で、画面をまたぐ UI の状態を jotai の atom で持ち、atom を部品や機能のフォルダの外の 1 か所に集めると決めた。そのフォルダの名前を決める。

zustand を使う前提だったころは、`stores/` という名前だった。jotai に替えたので、名前を決め直す。フォルダの中の分け方は、ADR-18 で決める。

## 決定要因 (Decision Drivers)

- フォルダの名前から、中に何が入っているかが読めること（`hooks/` に hook、`utils/` に純粋な関数を置くのと同じ付け方）
- ライブラリの import と、自分たちのコードの import を読み間違えないこと
- 何でも入る置き場にならないこと
- jotai の言葉（atom・ストア）と、取り違えないこと

## 検討した選択肢 (Considered Options)

- `atoms/`
- `jotai/`
- `states/`
- `stores/`
- `uiState/`

## 決定 (Decision Outcome)

**選択: `atoms/`**

決め手は、**中身を名前で表しながら、ライブラリの名前ともほかの置き場とも取り違えない**こと。中身は jotai の atom だけで、どのファイルも名前を `〜Atom` で終えるので、`atoms/` がそのまま中身を表す。

中身を表すだけなら `jotai/` も満たすが、ライブラリの import と並ぶと読み間違えやすい。`states/`・`uiState/` は、atom に置かない状態まで入りそうに読める。`stores/` は、jotai のストアと取り違える。

### 結果 (Consequences)

- Good, because フォルダの名前だけで、jotai の atom の置き場だと分かる
- Good, because `#/client/atoms/...` と、ライブラリの `jotai/vanilla` などの import を見分けやすい
- Bad, because jotai の言葉（atom）がフォルダの名前に出るので、atom という考え方の無いライブラリに替えたときは、名前も替える

### 確認方法 (Confirmation)

- フォルダの名前は、検査では確かめない。`apps/web/src/client/atoms/README.md` に置き場所として書き、レビューで見る

## 各選択肢の評価 (Pros and Cons of the Options)

### `atoms/` — 採用

- Good, because 中に何が入っているかで名前を付けていて、`hooks/`・`utils/` と同じ付け方になる
- Good, because ライブラリの名前とも、jotai のストアとも重ならない
- Neutral, because atom という考え方の無いライブラリに替えたときは、名前も替える（`jotai/` も同じ）

### `jotai/`

- Good, because どのライブラリのものかが、名前で分かる
- Bad, because `import ... from "jotai/vanilla"` と `#/client/jotai/...` が並ぶと、どちらがライブラリでどちらが自分たちのコードか読み間違えやすい
- Neutral, because ライブラリを替えたときは、名前も替える（`atoms/` も同じ）

### `states/`

- Bad, because 広すぎる。状態は TanStack Query・URL の search・`useState`・atom の 4 か所に分けて持つ（ライブラリ関連/ADR-10）。`states/` だと、状態なら何でも置く場所に読め、何でも入る置き場になる

### `stores/`

- Good, because zustand のころの名前のままで、直すところが少ない
- Bad, because jotai では「ストア」は `createStore()` で作る値の入れ物（`atomStore`）を指す。atom を置くフォルダに付けると、2 つを取り違える

### `uiState/`

- Good, because TanStack Query の状態（サーバーのデータ）と分けている意図が、名前に出る
- Bad, because 部品の中の `useState` も、URL の search に置くタブの選択も UI の状態なので、`states/` と同じく何でも入りそうに読める

## 補足情報 (More Information)

- 関係する ADR: ライブラリ関連/ADR-10（画面をまたぐ UI の状態に jotai を採用）、ADR-18（atom は機能ごとのフォルダに atom ごとのファイルで置く）
