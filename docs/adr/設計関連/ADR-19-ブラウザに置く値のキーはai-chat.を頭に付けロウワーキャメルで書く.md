---
status: accepted
date: 2026-12-12
scope: client
decision-makers: zui
consulted: Claude
informed:
---

# ブラウザに置く値のキーは ai-chat. を頭に付けロウワーキャメルで書く

## 背景と課題 (Context and Problem Statement)

ブラウザに置く値のキーは、置き場所ごとに `constants/` に集める（ADR-17）。キーの文字列そのものをどう書くかを決める。

キーの書き方に、広く決まった形は無い。storage ではロウワーキャメル・ドット区切り・コロン区切りがまちまちに使われ、cookie ではスネークケースやケバブケースが多い。sessionStorage・localStorage・cookie で書き方がばらばらだと、キーを見ても、どれが自分たちのものか、どの定数のものかを読み取りにくい。

## 決定要因 (Decision Drivers)

- 同じオリジンのほかのアプリと、キーが重ならないこと（開発中の `localhost` は、ほかのプロジェクトも使う。cookie はポートが違っても同じホストなら共有される）
- ブラウザの開発者ツールで、ライブラリが置いたキーと自分たちのキーを見分けられること
- sessionStorage・localStorage・cookie で、同じ形を使えること（cookie の名前には `:` などの区切り文字を使えない）
- キーから、定数のどの名前のものかをたどれること

## 検討した選択肢 (Considered Options)

- `ai-chat.<ロウワーキャメル>`（`ai-chat.chatDraft`）
- 頭に何も付けない（`chatDraft`）
- storage は `ai-chat:`、cookie は `ai-chat-` を頭に付ける（`ai-chat:chatDraft`・`ai-chat-chatDraft`）
- 全部をケバブケースにする（`ai-chat-chat-draft`）

## 決定 (Decision Outcome)

**選択: `ai-chat.<ロウワーキャメル>`**

決め手は、**3 つの置き場所で同じ形を使え、キーから定数をたどれる**こと。`.` は cookie の名前にも使えるので、置き場所ごとに書き分けずに済む。

- キーは `ai-chat.` で始め、そのあとを定数のキーと同じ名前（ロウワーキャメル）にする。`SESSION_STORAGE.keys.chatDraft` なら `ai-chat.chatDraft`
- sessionStorage・localStorage・cookie のどれも、この形にする

### 結果 (Consequences)

- Good, because 開発中の `localhost` で、ほかのプロジェクトのキーと重ならない
- Good, because 開発者ツールで、`ai-chat.` で始まるものが自分たちのキーだと分かる
- Good, because キーの後ろ半分が定数の名前と同じなので、キーから定数を探せる
- Bad, because 本番のオリジンはこのアプリだけのものなので、本番だけを考えれば頭の名前は無くても困らない

### 確認方法 (Confirmation)

- `constants/sessionStorage.ts` のキーが、この形になっている
- キーの形は、検査では確かめない。レビューで見る

## 各選択肢の評価 (Pros and Cons of the Options)

### `ai-chat.<ロウワーキャメル>` — 採用

- Good, because 3 つの置き場所で同じ形を使える
- Good, because 後ろ半分が定数の名前と同じになる
- Bad, because キーが少し長くなる

### 頭に何も付けない（`chatDraft`）

- Good, because キーが短く、定数の名前とそのまま同じになる
- Bad, because 開発中の `localhost` で、ほかのプロジェクトやライブラリのキーと重なることがある
- Bad, because 開発者ツールで、自分たちのキーを見分けにくい

### storage は `ai-chat:`、cookie は `ai-chat-` を頭に付ける

- Good, because storage では、コロン区切りという、名前の空間を表すよくある書き方になる
- Bad, because cookie の名前には `:` を使えないので、置き場所ごとに書き分けることになる

### 全部をケバブケースにする（`ai-chat-chat-draft`）

- Good, because 3 つの置き場所で同じ形を使える
- Bad, because アプリの名前とキーの名前の境目が読めない
- Bad, because 定数の名前（ロウワーキャメル）と書き方が変わり、キーから定数を探しにくい

## 補足情報 (More Information)

- 関係する ADR: ADR-17（ブラウザに置く値のキーは置き場所ごとに constants に集める）
- cookie の名前に使える文字: [RFC 6265](https://www.rfc-editor.org/rfc/rfc6265#section-4.1.1)（cookie-name は token で、`:` などの区切り文字を含められない）
