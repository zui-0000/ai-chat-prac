---
status: accepted
date: 2026-12-07
scope: client
decision-makers: zui
consulted: Claude
informed:
---

# ui の部品はほかの部品を読むかで分けない

## 背景と課題 (Context and Problem Statement)

`components/ui/` には、11 の部品が平らに並んでいる。Base UI を包むだけの部品（AlertDialog・Button・Field・IconButton・Input・Menu・Tooltip）と、ほかの ui の部品を組み合わせた部品（ChatMessage・CodeBlock・Markdown・Toast）が混ざっているので、フォルダを分けるかを決める。

2 つの境目は、はっきりしない。Toast と CodeBlock は、Base UI を包みながら、ほかの ui の部品（Button・IconButton）も読んでいる。Base UI を包むだけの部品も、閉じるボタンなどを足すと、ほかの ui の部品を読むようになる。

## 決定要因 (Decision Drivers)

- 見た目の部品を、Storybook と MCP の `UI/` の 1 か所で探せること（ADR-08 と同じねらい）
- 部品が育っても、置き場所と import のパスを動かさずに済むこと
- 部品同士が読み合う形を、検査で止められること

## 検討した選択肢 (Considered Options)

- 分けない
- ほかの ui の部品を読むかで分ける（`ui/primitives/` と `ui/compositions/`）
- チャット向けの部品かで分ける

## 決定 (Decision Outcome)

**選択: 分けない**

決め手は、**部品を `UI/` の 1 か所で探せて、部品が育ってもフォルダを移さずに済む**こと。

- `components/ui/` は、ほかの ui の部品を読むかにかかわらず、平らに並べる
- ui の部品は、ほかの ui の部品を組み合わせて作ってよい。読み合う形にはしない

### 結果 (Consequences)

- Good, because 部品の置き場所と import のパスを動かさずに済む
- Good, because 部品が Storybook と MCP の `UI/` に並んだまま、名前だけで探せる
- Bad, because ほかの ui の部品を読むかが、フォルダからは見えない。import を見て確かめる

### 確認方法 (Confirmation)

`apps/web/.dependency-cruiser.jsonc` の `no-circular` が、ui の部品同士が読み合う形を止める（`vp run lint:deps`）。

## 各選択肢の評価 (Pros and Cons of the Options)

### 分けない — 採用

- Good, because 部品が育っても、動かすものが無い
- Good, because 部品を探す場所が `UI/` の 1 か所のまま
- Bad, because 検査で止められるのは読み合う形だけで、依存の向き（Button が Markdown を読む、など）までは止められない
- Bad, because 部品が増えると、性格の違う部品が 1 つのフォルダに並ぶ

### ほかの ui の部品を読むかで分ける

Base UI を包むだけの部品を `ui/primitives/` に、ほかの ui の部品を読む部品を `ui/compositions/` に置く。`primitives/` から ui の部品を読むことを、依存の検査で止める。

- Good, because 部品同士の依存の向きが、フォルダで見え、検査でも止められる
- Bad, because 部品にほかの ui の部品を 1 つ足すたびに、フォルダを移ることになり、import のパスも変わる

### チャット向けの部品かで分ける

ChatMessage・CodeBlock・Markdown のような、チャットで使う部品を別のフォルダに置く。

- Good, because 何に使う部品かで探せる
- Bad, because チャット向けかどうかは、依存の検査では止められない
- Bad, because ADR-08 で捨てた「使う機能の数で置き場所を決める」に近く、ほかの機能でも使うようになると動かすことになる

## 補足情報 (More Information)

- Sansan の One UI の Storybook は、Dialog・ComboBox・Header・Table のように組み立てた部品も、Button や Input と同じ `Components/` の下に平らに並べている
- 関係する ADR: ADR-08（見た目の部品は機能を知らなければ ui に置く）、ライブラリ関連/ADR-03（部品に Base UI と CSS Modules を採用）
