---
status: accepted
date: 2026-12-12
scope: client
decision-makers: zui
consulted: Claude
informed:
---

# ブラウザに置く値のキーは置き場所ごとに constants に集める

## 背景と課題 (Context and Problem Statement)

FE は、ブラウザに値を置くことがある。入力の下書きは sessionStorage に置き（ADR-16）、これから localStorage や cookie に置くものも出てくる。

キーを使う場所ごとに文字列で書くと、アプリがブラウザに何を置いているかを見渡せず、キーが重なっても気づけない。cookie では、名前に加えて属性（`max-age`・`path`・`SameSite` など）も、置くたびにそろえる必要がある。キーと属性をどこで決めるかを決める。

## 決定要因 (Decision Drivers)

- アプリがブラウザに置くものを、1 か所で見渡せること
- どのキーがどの置き場所のものかを、取り違えないこと
- 同じオリジンのほかのアプリと、キーが重ならないこと
- cookie の属性が、置く場所ごとにばらつかないこと

## 検討した選択肢 (Considered Options)

- 置き場所ごとに `constants/` の 1 ファイルに集める
- 1 つのファイルに、storage も cookie もまとめる
- 使う場所ごとに文字列で書く

## 決定 (Decision Outcome)

**選択: 置き場所ごとに `constants/` の 1 ファイルに集める**

決め手は、**ブラウザに置くものを見渡せ、置き場所を取り違えない**こと。ファイルが置き場所ごとに分かれていれば、sessionStorage を読むコードが localStorage のキーを使う、といった取り違えが起きにくい。

| 置き場所       | ファイル                      | 定数                   |
| -------------- | ----------------------------- | ---------------------- |
| sessionStorage | `constants/sessionStorage.ts` | `SESSION_STORAGE.keys` |
| localStorage   | `constants/localStorage.ts`   | `LOCAL_STORAGE.keys`   |
| cookie         | `constants/cookie.ts`         | `COOKIE`               |

- 集めるのは、キー（cookie の名前）と、置き方の決まった値（cookie の `max-age`・`path`・`SameSite`・`Secure` などの属性）。使う側に、キーの文字列や属性の値を直に書かない
- 置く値そのものの制約（下書きの長さの上限など）は、その値の定数（`constants/chatDraft.ts` など）に置く。置き場所でなく、入力そのものの決まりのため
- キーの頭には、アプリの名前を付ける。storage は `ai-chat:`、cookie は名前に `:` を使えないので `ai-chat-` にする。開発中の `localhost` のように、同じオリジン（cookie はポートが違っても同じホスト）のほかのアプリと共有することがあるため
- ファイルは、置くものができたときに作る

### 結果 (Consequences)

- Good, because アプリがブラウザに置くものを、`constants/` の 3 つのファイルで見渡せる
- Good, because 置き場所をファイルで分けるので、キーと置き場所の組み合わせを取り違えにくい
- Good, because cookie の属性が 1 か所で決まり、置く場所ごとにばらつかない
- Bad, because キーを 1 つ足すたびに、使う場所と定数のファイルの 2 か所を触る

### 確認方法 (Confirmation)

- `constants/sessionStorage.ts` の `SESSION_STORAGE.keys` に、アプリが sessionStorage に置くキーが並んでいる
- キーや属性を直に書いていないかは、レビューで見る

## 各選択肢の評価 (Pros and Cons of the Options)

### 置き場所ごとに `constants/` の 1 ファイルに集める — 採用

- Good, because 置き場所ごとのファイルを開けば、そこに置くものが全部分かる
- Good, because ファイル名と定数の名前が、`constants/chatDraft.ts` の `CHAT_DRAFT` と同じ付け方になる
- Bad, because 置き場所が増えると、ファイルも増える

### 1 つのファイルに、storage も cookie もまとめる

- Good, because 見るファイルが 1 つで済む
- Bad, because どのキーがどの置き場所のものかを、ファイルの中の書き分けで見ることになり、取り違えやすい
- Bad, because ファイルの名前が、中身を 1 語で表しにくい

### 使う場所ごとに文字列で書く

- Good, because 定数のファイルが要らない
- Bad, because アプリがブラウザに何を置いているかを見渡せず、キーが重なっても気づけない
- Bad, because cookie の属性を、置くたびに書くことになり、ばらつく

## 補足情報 (More Information)

- 関係する ADR: ADR-16（読み込み直しで残す UI の状態は sessionStorage に置く）
