---
status: accepted
date: 2026-12-12
scope: client
decision-makers: zui
consulted: Claude
informed:
---

# atom は機能ごとのフォルダに atom ごとのファイルで置く

## 背景と課題 (Context and Problem Statement)

ライブラリ関連/ADR-10 で atom を 1 か所に集めると決め、ADR-15 でそのフォルダの名前を `atoms/` にした。フォルダの中をどう分けるかを決める。

atom は、いくつもの機能から読む。使う側から、どの機能の atom かを読み取れ、目当ての atom にすぐたどり着けるようにしたい。

## 決定要因 (Decision Drivers)

- 使う側から、atom と部品を同じ機能の名前で行き来できること
- 1 つの atom を、エディタのタブとファイル名の検索で見つけやすいこと
- 機能を消すときに、消す atom がまとまっていること
- ファイル名を、export するものの名前にするというこのリポジトリの決まりに合うこと

## 検討した選択肢 (Considered Options)

- 機能ごとのフォルダに、atom ごとのファイルで置く
- 機能ごとのフォルダに、`atoms.ts` を 1 つ置く
- 機能で分けず、`atoms/` の直下に並べる

## 決定 (Decision Outcome)

**選択: 機能ごとのフォルダに、atom ごとのファイルで置く**

決め手は、**機能の名前で atom と部品を行き来でき、1 つの atom をファイル名で探せる**こと。

- atom は `src/client/atoms/<機能>/<atom の名前>.ts` に置く
- 機能の名前は、機能の部品のフォルダ（`components/features/<機能>/`、設計関連/ADR-08）と同じにし、書き方はロウワーキャメルにする（`features/Chat/` なら `atoms/chat/`）。パスカルケースにするのは部品のフォルダだけで、atom のフォルダは部品のフォルダではないため。機能の部品のフォルダがまだ無い機能も、その機能の名前で切る
- 機能に属さない、アプリ全体の UI の状態（共通のエラーのダイアログなど）は、その UI の名前でフォルダを切る（`errorDialog/`）。`common/`・`app/` は作らない。何が入るか名前から読めず、何でも入る置き場になるため
- atom が 1 つだけでも、フォルダを切る。あとで移すと、import のパスが全部変わるため
- 1 ファイルに、基になる atom を 1 つ置く。それだけを読み書きする派生の atom と書き込み専用の atom は、同じファイルに置いてよい

### 結果 (Consequences)

- Good, because atom と部品を、機能の名前で行き来できる
- Good, because ファイル名が atom の名前なので、エディタのタブとファイル名の検索で見分けられる
- Good, because 機能を消すときは、その機能のフォルダを消せばよい
- Bad, because ファイルが細かく増える。小さな機能でも、フォルダとファイルが 1 つずつ要る
- Bad, because 機能の名前の書き方が、部品のフォルダ（パスカルケース）と atom のフォルダ（ロウワーキャメル）で違う

### 確認方法 (Confirmation)

- フォルダとファイルの分け方は、検査では確かめない。`apps/web/src/client/atoms/README.md` に書き、レビューで見る

## 各選択肢の評価 (Pros and Cons of the Options)

### 機能ごとのフォルダに、atom ごとのファイルで置く — 採用

- Good, because ファイル名が export する atom の名前になり、このリポジトリのファイル名の決まりと合う
- Good, because どの機能の atom かが、パスで分かる
- Bad, because ファイルとフォルダの数が増える

### 機能ごとのフォルダに、`atoms.ts` を 1 つ置く

- Good, because ファイルが少なく、機能の atom を 1 か所で見渡せる
- Bad, because 同じ名前のファイルが並び、エディタのタブとファイル名の検索で見分けられない
- Bad, because ファイル名が export するものの名前にならず、このリポジトリのファイル名の決まりと合わない

### 機能で分けず、`atoms/` の直下に並べる

- Good, because フォルダが増えない
- Bad, because atom が増えると、どの機能のものかがファイル名の頭でしか分からず、並びが長くなる
- Bad, because 機能を消すときに、消す atom を探し回ることになる

## 補足情報 (More Information)

- 関係する ADR: ライブラリ関連/ADR-10（画面をまたぐ UI の状態に jotai を採用）、ADR-15（atom のフォルダの名前は atoms にする）、ADR-08（見た目の部品は機能を知らなければ ui に置く）
