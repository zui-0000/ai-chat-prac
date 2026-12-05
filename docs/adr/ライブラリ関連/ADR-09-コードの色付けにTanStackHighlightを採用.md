---
status: accepted
date: 2026-12-05
scope: client
decision-makers: zui
consulted: Claude
informed:
---

# コードの色付けに TanStack Highlight を採用

## 背景と課題 (Context and Problem Statement)

返答の中のコードブロックは、`ui/` の CodeBlock の部品で描き、言語ごとに色を付ける。その色付けに使うライブラリを決める。

返答は少しずつ流れてくるので、コードブロックも、字が届くたびに色を付け直す。返答の Markdown は TanStack Markdown で描いている（ライブラリ関連/ADR-08）。

## 決定要因 (Decision Drivers)

- 流れている途中に色を付け直しても、色の無い字がちらつかないこと
- バンドルが小さいこと（CodeBlock は、会話の画面にいつも載る）
- 色付けの結果を React の要素で組めて、HTML の文字を差し込まなくて済むこと
- 色をライブラリのテーマでなく、このサイトの色で付けられること
- 依存が少なく、取り込みの守り（provenance）があること
- FE のライブラリを TanStack にそろえられること

## 検討した選択肢 (Considered Options)

- TanStack Highlight（`@tanstack/highlight`）
- Shiki

## 決定 (Decision Outcome)

**選択: TanStack Highlight**

決め手は、**同期で色を付けられ、同じ言語を入れても Shiki の 20 分の 1 ほどの大きさで済む**こと。依存が無く、Markdown と同じ TanStack にそろう。

大きさは、どちらも同じ 20 言語を入れて字を色の種類に分けるだけの入口を作り、minify と gzip をかけて測った（Shiki は JavaScript の正規表現のエンジンと、テーマを 1 つ入れた）。

| 案                 | 大きさ |
| ------------------ | ------ |
| TanStack Highlight | 11 KB  |
| Shiki              | 191 KB |

扱う 79 の言語は、選ばずに全部入れる。全部入れても 28 KB で、Shiki に 20 言語だけ入れたときの 7 分の 1 ほどで済む。言語を絞ると、どれがよく使われる言語かを決め続けることになるので、色が付く言語の広さを取った。

### 結果 (Consequences)

- Good, because 色付けが同期なので、流れている途中に字が届くたびに付け直しても、色の無い字が挟まらない
- Good, because 結果を「色の種類と字」の並びで受け取れる。React の span で組めるので、`dangerouslySetInnerHTML` が要らない
- Good, because 色の種類（キーワード・文字列・コメントなど）だけを返し、色は持たない。このサイトの色を CSS で当てられる
- Good, because 扱わない言語が来ても、色を付けずに出すだけで済む
- Bad, because エディターと同じ文法（TextMate）で読むわけではないので、Shiki ほど正確には分けない。返答のコードを読みやすくするだけなら足りる
- Bad, because 扱う言語は 79 で、Shiki より少ない

### 確認方法 (Confirmation)

- `apps/web/package.json` の依存に `@tanstack/highlight` があり、ほかの色付けのライブラリが無いこと
- 色付けのライブラリを読むのは `components/ui/CodeBlock/` だけであること

## 各選択肢の評価 (Pros and Cons of the Options)

### TanStack Highlight — 採用

- Good, because 同期で動き、minify と gzip で 11 KB（20 言語）。79 言語を全部入れても 28 KB
- Good, because 依存が無く、provenance を付けて公開されている
- Good, because Markdown と同じ TanStack にそろう
- Neutral, because 出てから日が浅く（1.x）、使っている人はまだ少ない
- Bad, because 字句の分け方は簡易で、エディターほど正確ではない

### Shiki

- Good, because VS Code と同じ文法で読むので、いちばん正確に色を付ける
- Good, because 扱う言語とテーマが多く、広く使われている
- Bad, because 同じ 20 言語で 191 KB になる。言語の文法が大きい
- Bad, because 文法を読み込むのがふつう非同期で、同期で使うには、言語とテーマを先にまとめて読み込んでおく必要がある
- Bad, because 色をテーマが持つので、このサイトの色で付けるには、テーマを自分で作るか CSS の変数のテーマに替える

## 補足情報 (More Information)

### この決定が変わりうるとき

- 返答のコードで、色の分け方の粗さが目立って読みにくいとき（Shiki を、言語を遅れて読み込む形でもう一度比べる）
- 扱わない言語がよく出て、困るとき
- 会話の画面の読み込みの重さが問題になったとき（色付けを別の chunk に分けて、画面を開いたときに先に読み込む。読み込み終わるまでは色を付けずに出す）
