---
status: accepted
date: 2026-12-12
scope: client
decision-makers: zui
consulted: Claude
informed:
---

# 読み込み直しで残す UI の状態は sessionStorage に置く

## 背景と課題 (Context and Problem Statement)

画面をまたぐ UI の状態のうち、URL に出さずに、読み込み直しでも残したいもの（入力の下書きなど）がある（ライブラリ関連/ADR-10）。jotai の `atomWithStorage` を使えば、atom の値をブラウザの storage に置ける。どこに置くかを決める。

キーをどこで決めるかは、ADR-17 で決める。

## 決定要因 (Decision Drivers)

- 読み込み直しで、値が残ること
- タブを 2 つ開いても、片方の入力がもう片方に出ないこと
- 送らなかった入力が、端末に残り続けないこと
- 最初の描画から、残した値で出せること（読むのを待って差し替わり、ちらつかないこと）

## 検討した選択肢 (Considered Options)

- sessionStorage
- localStorage
- IndexedDB
- cookie

## 決定 (Decision Outcome)

**選択: sessionStorage**

決め手は、**読み込み直しでは残り、タブをまたいで混ざらず、タブを閉じれば消える**こと。下書きのような値には、この残り方がちょうどよい。

- `atomWithStorage` の storage は sessionStorage にする
- ブラウザを閉じても残す理由があるものだけ、localStorage にする。理由はコードのコメントに書く

### 結果 (Consequences)

- Good, because 読み込み直しでは下書きが残り、タブを閉じれば消える
- Good, because タブごとに値が分かれ、2 つのタブで入力が混ざらない
- Bad, because ブラウザを閉じると下書きが消える。閉じても残したくなったら、そのときに localStorage へ移す
- Bad, because サイトのデータを止めたブラウザでは storage を読めず、読み込み直しで値が残らない（画面は止めずに、何も残さない storage で動かす）

### 確認方法 (Confirmation)

- 下書きの atom のテストが、書き込んだ値が sessionStorage に残ることを確かめる
- localStorage を使うところに理由があるかは、レビューで見る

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

## 補足情報 (More Information)

- 関係する ADR: ライブラリ関連/ADR-10（画面をまたぐ UI の状態に jotai を採用）、ADR-17（ブラウザに置く値のキーは置き場所ごとに constants に集める）
