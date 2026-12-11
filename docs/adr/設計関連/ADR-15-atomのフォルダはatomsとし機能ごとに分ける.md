---
status: accepted
date: 2026-12-12
scope: client
decision-makers: zui
consulted: Claude
informed:
---

# atom のフォルダは atoms とし機能ごとに分ける

## 背景と課題 (Context and Problem Statement)

ライブラリ関連/ADR-10 で、画面をまたぐ UI の状態を jotai の atom で持ち、atom を部品や機能のフォルダの外の 1 か所に集めると決めた。残るのは、そのフォルダの名前と、中の分け方である。

zustand を使う前提だったころは、`stores/` という名前だった。jotai に替えたので、名前を決め直す。

## 決定要因 (Decision Drivers)

- フォルダの名前から、中に何が入っているかが読めること（`hooks/` に hook、`utils/` に純粋な関数を置くのと同じ付け方）
- ライブラリの import と、自分たちのコードの import を読み間違えないこと
- 何でも入る置き場にならないこと
- 使う側から、atom と部品を同じ名前で探せること
- 1 つの atom を、エディタのタブとファイル名の検索で見つけやすいこと

## 検討した選択肢 (Considered Options)

フォルダの名前:

- `atoms/`
- `jotai/`
- `states/`
- `stores/`
- `uiState/`

中の分け方:

- 機能ごとのフォルダに、atom ごとのファイルで置く
- 機能ごとのフォルダに、`atoms.ts` を 1 つ置く
- 機能で分けず、`atoms/` の直下に並べる

## 決定 (Decision Outcome)

**選択: `atoms/` に、機能ごとのフォルダと atom ごとのファイルで置く**

決め手は、**名前から中身が読め、ほかの置き場と取り違えない**こと。中身は jotai の atom だけで、どのファイルも名前を `〜Atom` で終えるので、`atoms/` がそのまま中身を表す。

- atom は `src/client/atoms/<機能>/<atom の名前>.ts` に置く。機能のフォルダの名前は `components/features/<機能>/` とそろえ、atom と部品を同じ名前で探せるようにする
- 機能に属さない、アプリ全体の UI の状態（共通のエラーのダイアログなど）も、その UI の名前でフォルダを切る（`errorDialog/`）。`common/`・`app/` は作らない。何が入るか名前から読めず、何でも入る置き場になるため
- atom が 1 つだけでも、フォルダを切る。あとで移すと、import のパスが全部変わるため
- 1 ファイルに、基になる atom を 1 つ置く。それだけを読み書きする派生の atom と書き込み専用の atom は、同じファイルに置いてよい

### 結果 (Consequences)

- Good, because フォルダの名前だけで、jotai の atom の置き場だと分かる
- Good, because atom と部品を、機能の名前で行き来できる
- Good, because ファイル名が atom の名前なので、エディタのタブとファイル名の検索で見分けられる
- Bad, because ファイルが細かく増える。小さな機能でも、フォルダとファイルが 1 つずつ要る
- Bad, because ライブラリを jotai から替えたときは、フォルダの名前も替えることになる

### 確認方法 (Confirmation)

- `lint:deps` の `atoms-only-in-atoms` が、`atoms/` の外で atom を作ると止める
- フォルダの名前とファイルの分け方は、`apps/web/src/client/atoms/README.md` に書き、レビューで見る

## 各選択肢の評価 (Pros and Cons of the Options)

### `atoms/` に、機能ごとのフォルダと atom ごとのファイルで置く — 採用

- Good, because 中に何が入っているかで名前を付けていて、`hooks/`・`utils/` と同じ付け方になる
- Good, because `lint:deps` の決まりの名前（`atoms-only-in-atoms`・`atoms-not-to-upper`）とも合う
- Bad, because jotai の言葉（atom）がフォルダの名前に出るので、ライブラリを替えると名前も替わる

### `jotai/`

- Bad, because 中身でなく、ライブラリの名前になる。ライブラリを替えると名前も替わる
- Bad, because `import ... from "jotai/vanilla"` と `#/client/jotai/...` が並ぶと、どちらがライブラリでどちらが自分たちのコードか読み間違えやすい

### `states/`

- Bad, because 広すぎる。状態は TanStack Query・URL の search・`useState`・atom の 4 か所に分けて持つ（ライブラリ関連/ADR-10）。`states/` だと、状態なら何でも置く場所に読め、何でも入る置き場になる

### `stores/`

- Good, because zustand のころの名前のままで、直すところが少ない
- Bad, because jotai では「ストア」は `createStore()` で作る値の入れ物（`atomStore`）を指す。atom を置くフォルダに付けると、2 つを取り違える

### `uiState/`

- Good, because TanStack Query の状態（サーバーのデータ）と分けている意図が、名前に出る
- Bad, because 部品の中の `useState` も、URL の search に置くタブの選択も UI の状態なので、`states/` と同じく何でも入りそうに読める

### 機能ごとのフォルダに、`atoms.ts` を 1 つ置く

- Good, because ファイルが少なく、機能の atom を 1 か所で見渡せる
- Bad, because 同じ名前のファイルが並び、エディタのタブとファイル名の検索で見分けられない
- Bad, because ファイル名が export するものの名前にならず、このリポジトリのファイル名の決まりと合わない

### 機能で分けず、`atoms/` の直下に並べる

- Good, because フォルダが増えない
- Bad, because atom が増えると、どの機能のものかがファイル名の頭でしか分からず、並びが長くなる
- Bad, because 機能を消すときに、消す atom を探し回ることになる

## 補足情報 (More Information)

- 関係する ADR: ライブラリ関連/ADR-10（画面をまたぐ UI の状態に jotai を採用）、設計関連/ADR-08（見た目の部品は機能を知らなければ ui に置く）
