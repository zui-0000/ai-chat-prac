---
status: accepted
date: 2026-12-05
scope: client
decision-makers: zui
consulted: Claude
informed:
---

# 返答の Markdown に TanStack Markdown を採用

## 背景と課題 (Context and Problem Statement)

AI の返答の文字のパーツは、`ui/` の Markdown の部品で描く（設計関連/ADR-03）。その部品の中で、Markdown を読んで React の要素にするライブラリを決める。

返答は少しずつ流れてくるので、書いている途中の文字（閉じていない `**`、開いたままのコードブロックなど）も、崩れずに描けることが要る。返答の中に AI が書いた HTML があっても、そのまま描かない（見た目をデザインシステムの外に出さず、AI が書いたマークアップを描かないため。設計関連/ADR-03 と同じ考え）。

FE は、ルーターに TanStack Router、サーバーのデータに TanStack Query を使っている。

## 決定要因 (Decision Drivers)

- 流れている途中の文字を、崩れずに描けること
- 返答の中の HTML を、何もしなくても描かないこと。描き方を部品ごとに差し替えられること
- バンドルが小さいこと（返答を描く部品は、会話の画面にいつも載る）
- 依存が少なく、取り込みの守り（trusted publishing）があること
- 表・タスクの箇条書き・取り消し線（GFM）を描けること
- FE のライブラリを TanStack にそろえられること

## 検討した選択肢 (Considered Options)

- TanStack Markdown（`@tanstack/markdown`）
- markdown-to-jsx
- react-markdown と remark-gfm
- brookmd（Rust で書き、WASM で動かす）
- Streamdown
- flowdown

## 決定 (Decision Outcome)

**選択: TanStack Markdown**

決め手は、**流れている途中の文字の扱いと、HTML を描かない既定を持ったうえで、比べた中でいちばん小さい**こと。依存が無く、Router と Query と同じ TanStack にそろう。markdown-to-jsx は手堅いが 4 倍の大きさになり、react-markdown は流れている途中の扱いが無いうえに依存が多い。

大きさは、それぞれを React の部品として 1 つ描くだけの入口を作り、react を外して minify と gzip をかけて測った。

| 案                           | 大きさ                 |
| ---------------------------- | ---------------------- |
| TanStack Markdown            | 7 KB                   |
| markdown-to-jsx              | 28 KB                  |
| react-markdown と remark-gfm | 50 KB                  |
| brookmd                      | JS 21 KB と WASM 95 KB |

### 結果 (Consequences)

- Good, because 流れている途中の文字は、拡張（`streamingMarkdownExtension`）を付けるだけで扱える。書き終わったあとも付けたままでよいので、途中と終わりで部品を替えない
- Good, because 返答の中の HTML は、既定で字のまま出る。`javascript:` のリンクも既定で消える
- Good, because 描き方は `components` で要素ごとに差し替えられ、読んだ結果も拡張で手を入れられる（画像を代わりの文字にする、など）
- Good, because 依存が無く、Router・Query と同じ TanStack にそろう
- Bad, because CommonMark を全部は扱わない（下線で書く見出しや、字下げで書くコードブロックは描けない）。AI の返答ではほとんど使わない書き方なので、困ったときに考える
- Bad, because 閉じていない `**` などは、閉じるまで字のまま見える。気になれば、チャットの画面で、流れている途中の文字だけを先に閉じてから渡す（remend など）

### 確認方法 (Confirmation)

- `apps/web/package.json` の依存に `@tanstack/markdown` があり、ほかの Markdown のライブラリが無いこと
- Markdown を描くのは `components/ui/Markdown/` だけで、ほかの部品は `@tanstack/markdown` を直に読まないこと

## 各選択肢の評価 (Pros and Cons of the Options)

### TanStack Markdown — 採用

- Good, because 流れている途中の文字を扱う拡張を、ライブラリが持っている
- Good, because HTML は、有効にしない限り描かない
- Good, because minify と gzip で 7 KB。依存が無く、trusted publishing で公開されている
- Good, because Router・Query と同じ TanStack にそろう
- Neutral, because 出てから日が浅く（1.x）、使っている人はまだ少ない
- Bad, because CommonMark を全部は扱わない

### markdown-to-jsx

- Good, because 長く使われていて、依存が無い
- Good, because 閉じていない記号を、閉じるまで隠せる
- Bad, because 28 KB で、TanStack Markdown の 4 倍になる

### react-markdown と remark-gfm

- Good, because いちばん広く使われている。unified のプラグインで、何でも足せる
- Bad, because 流れている途中の文字の扱いが無い。足すなら remend などを別に入れ、60 KB になる
- Bad, because unified のパッケージが 50 個近く付き、50 KB になる

### brookmd

- Good, because Rust で書いた解析を WASM で動かすので、長い文字でも速い
- Bad, because JS 21 KB と WASM 95 KB で、比べた中でいちばん大きい
- Bad, because 描くときに、作った HTML の文字を `dangerouslySetInnerHTML` で差し込む。要素ごとに差し替えられず、HTML を描かない守りを自分で持つことになる
- Bad, because 作者が 1 人で、Vite の `optimizeDeps` の設定も要る

### Streamdown

- Good, because AI の返答を流しながら描くために作られている
- Bad, because `tailwind-merge` を使い、Tailwind が前提になっている。部品は Base UI と CSS Modules で作る（ライブラリ関連/ADR-03）

### flowdown

- Good, because 流れている途中の文字を描くために作られている
- Bad, because 出てから 3 週間で、trusted publishing で公開されていない

## 補足情報 (More Information)

### この決定が変わりうるとき

- 閉じていない記号が見えるのが気になり、先に閉じる手当てでも足りないとき（markdown-to-jsx をもう一度比べる）
- AI の返答で、TanStack Markdown が扱わない書き方が多く出て、描けずに困るとき
