---
status: accepted
date: 2026-12-12
scope: client
decision-makers: zui
consulted: Claude
informed:
---

# ブラウザに残す値は sessionStorage に置きキーは constants に集める

## 背景と課題 (Context and Problem Statement)

画面をまたぐ UI の状態のうち、URL に出さずに、読み込み直しでも残したいもの（入力の下書きなど）がある（ライブラリ関連/ADR-10）。jotai の `atomWithStorage` を使えば、atom の値をブラウザの storage に置ける。

どの storage に置くかと、storage や cookie のキーをどこで決めるかを決める。キーを使う場所ごとに文字列で書くと、アプリがブラウザに何を置いているかを見渡せず、キーが重なっても気づけない。

## 決定要因 (Decision Drivers)

- 読み込み直しで、値が残ること
- タブを 2 つ開いても、片方の入力がもう片方に出ないこと
- 送らなかった入力が、端末に残り続けないこと
- 最初の描画から、残した値で出せること（読むのを待って差し替わり、ちらつかないこと）
- アプリがブラウザに置くものを、1 か所で見渡せること
- 同じオリジンのほかのアプリと、キーが重ならないこと

## 検討した選択肢 (Considered Options)

置く場所:

- sessionStorage
- localStorage
- IndexedDB
- cookie

キーを決める場所:

- storage ごとに `constants/` の 1 ファイルに集める
- 1 つのファイルに、storage も cookie もまとめる
- 使う場所ごとに文字列で書く

## 決定 (Decision Outcome)

**選択: sessionStorage に置き、キーは storage ごとに `constants/` の 1 ファイルに集める**

決め手は、**読み込み直しでは残り、タブをまたいで混ざらず、タブを閉じれば消える**こと。下書きのような値には、この残り方がちょうどよい。

- `atomWithStorage` の storage は sessionStorage にする。ブラウザを閉じても残す理由があるものだけ、localStorage にする
- キーは、置き場所ごとに `constants/` の 1 ファイルに集める。sessionStorage は `constants/sessionStorage.ts`（`SESSION_STORAGE.keys`）、localStorage は `constants/localStorage.ts`（`LOCAL_STORAGE.keys`）、cookie は `constants/cookie.ts`（`COOKIE`）にする。cookie は、名前と置き方の決まった属性（`max-age`・`path`・`SameSite`・`Secure` など）を集める。ファイルは、置くものができたときに作る
- 置く値そのものの制約（下書きの長さの上限など）は、その値の定数（`constants/chatDraft.ts` など）に置く。storage でなく、入力そのものの決まりのため
- キーの頭には、アプリの名前を付ける。storage は `ai-chat:`、cookie は名前に `:` を使えないので `ai-chat-` にする。開発中の `localhost` のように、同じオリジン（cookie はポートが違っても同じホスト）のほかのアプリと共有することがあるため

### 結果 (Consequences)

- Good, because 読み込み直しでは下書きが残り、タブを閉じれば消える
- Good, because タブごとに値が分かれ、2 つのタブで入力が混ざらない
- Good, because アプリがブラウザに置くものを、`constants/` の 3 つのファイルで見渡せる
- Good, because ファイルを置き場所ごとに分けるので、sessionStorage を読むコードが localStorage のキーを使う、といった取り違えが起きにくい
- Bad, because ブラウザを閉じると下書きが消える。閉じても残したくなったら、そのときに localStorage へ移す
- Bad, because サイトのデータを止めたブラウザでは storage を読めず、読み込み直しで値が残らない（画面は止めずに、何も残さない storage で動かす）

### 確認方法 (Confirmation)

- `constants/sessionStorage.ts` の `SESSION_STORAGE.keys` に、アプリが sessionStorage に置くキーが並んでいる
- 下書きの atom のテストが、書き込んだ値がこのキーで sessionStorage に残ることを確かめる
- キーを文字列で直に書いていないかは、レビューで見る

## 各選択肢の評価 (Pros and Cons of the Options)

### sessionStorage — 採用

- Good, because 読み込み直しでは残り、タブを閉じると消える
- Good, because タブごとに分かれるので、2 つのタブで値を奪い合わない
- Good, because 同期で読めるので、最初の描画から残した値で出せる
- Bad, because ブラウザを閉じると消える

### localStorage

- Good, because ブラウザを閉じても残る
- Bad, because タブをまたいで 1 つの値を共有するので、タブを 2 つ開くと値を奪い合い、片方の入力がもう片方に出る
- Bad, because 送らなかった入力が、端末に残り続ける。共有の PC では、ほかの人に見られることもある

### IndexedDB

- Good, because 大きな値や、たくさんの値を置ける
- Bad, because 読むのが非同期なので、最初の描画は初期値で出て、読めたあとに差し替わる
- Bad, because 下書きのような小さな文字列には大きすぎる

### cookie

- Bad, because 置いた値が、リクエストのたびにサーバーへ送られる
- Bad, because 1 つあたり約 4KB までで、長い下書きが入らない

### 1 つのファイルに、storage も cookie もまとめる

- Good, because 見るファイルが 1 つで済む
- Bad, because どのキーがどの storage のものかを、ファイルの中の書き分けで見ることになり、取り違えやすい

### 使う場所ごとに文字列で書く

- Good, because 定数のファイルが要らない
- Bad, because アプリがブラウザに何を置いているかを見渡せず、キーが重なっても気づけない

## 補足情報 (More Information)

- 関係する ADR: ライブラリ関連/ADR-10（画面をまたぐ UI の状態に jotai を採用）
