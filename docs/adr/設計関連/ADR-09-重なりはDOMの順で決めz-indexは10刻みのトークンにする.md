---
status: accepted
date: 2026-12-04
scope: client
decision-makers: zui
consulted: Claude
informed:
---

# 重なりは DOM の順で決め z-index は 10 刻みのトークンにする

## 背景と課題 (Context and Problem Statement)

トーストを作るときに、ダイアログより上に出す必要があり、初めて z-index のトークン（`--z-index-toast`）を足した。これから固定のヘッダーやスクロールの上に浮くボタンなど、重なるものが増えるので、どの要素に z-index を付けるか、値をどう決めるかを先に決めておく。

前提は 2 つある。

- ダイアログ・メニュー・ツールチップなどのポップアップは、Base UI が Portal で `body` の直下に、開いた順に描く。z-index が無くても、あとから開いたもの（ダイアログの中で開くメニューなど）が上に出る
- `#root` は `isolation: isolate` で重なりを区切っている。アプリの中の z-index は、どれだけ大きくても `#root` の中だけで比べられ、ポップアップを越えない

## 決定要因 (Decision Drivers)

- ダイアログの中で開くメニューやツールチップが、裏に隠れないこと
- 値を見ただけで、どれが上に出るかが読めること
- あとから間に層を足すときに、ほかの値を振り直さずに済むこと

## 検討した選択肢 (Considered Options)

- ポップアップも含め、全部の層に z-index の段を割り当てる（MUI・Bootstrap の形）
- DOM の順で決め、決まらないものだけ 10 刻みのトークンにする
- 同じく DOM の順で決め、100 刻みのトークンにする
- 同じく DOM の順で決め、1 刻みのトークンにする（トーストを作ったときの形）

## 決定 (Decision Outcome)

**選択: DOM の順で決め、決まらないものだけ 10 刻みのトークンにする**

決め手は、**ポップアップを開いた順に重ねる Base UI の動きを崩さず、`#root` の区切りのおかげで、外の z-index と大きさを競う必要が無い**こと。

- 重なりは、まず DOM の順で決める。ポップアップには z-index を付けない
- z-index を使うのは、DOM の順では決まらないときだけにする
  - `body` の直下にあって、ポップアップより先に描くのに上に出したいもの（トースト）
  - `#root` の中で重なるもの（固定のヘッダー、スクロールの上に浮くボタンなど）
- トークンは役割の名前にする（`--z-index-toast`。いずれ `--z-index-header`）。使う部品ができたときに足し、空の段を先に並べない
- 値は 10 刻みにする。`#root` の中と `body` の直下は本来比べ合わないが、目盛りは 1 本にし、画面で上に出るものほど大きくする。今はトーストだけなので、`--z-index-toast: 10`

### 結果 (Consequences)

- Good, because ダイアログの中で開くメニューやツールチップが、いつも上に出る
- Good, because トークンのファイルを上から読めば、重なる順が分かる
- Good, because 間に層を足すときは、間の値（15 など）を使えば、ほかの値を振り直さずに済む
- Bad, because 層を足すと、上に出したい相手との関係を見て、既存の値を上げ直すことがある（ヘッダーを 10 で足すなら、トーストを 20 に上げる）
- Bad, because `#root` の中と `body` の直下を 1 本の目盛りに並べるので、比べ合わない値どうしにも大小を付ける

### 確認方法 (Confirmation)

- z-index の値は `apps/web/src/client/styles/tokens/zIndex.css` にだけ置き、部品の CSS では `var(--z-index-*)` を使う
- Storybook の `UI/Toast` の `OverDialog` で、トーストがダイアログより上に出ることを見る。`UI/Menu` と `UI/AlertDialog` のストーリーで、z-index を持つ要素があっても、ポップアップが上に出ることを見る

## 各選択肢の評価 (Pros and Cons of the Options)

### ポップアップも含め、全部の層に z-index の段を割り当てる（MUI・Bootstrap の形）

MUI は 1000 台を 100 刻み（appBar 1100・modal 1300・snackbar 1400・tooltip 1500）、Bootstrap は 1000 台を 10 刻み（dropdown 1000・modal 1055・tooltip 1080・toast 1090）で、ポップアップの種類ごとに値を持つ。

- Good, because 見慣れた形で、種類ごとの上下がひと目で分かる
- Bad, because ポップアップに z-index を付けると、ダイアログ（1300）の中で開くメニュー（それより小さい値）が裏に隠れる。Base UI は開いた順に重ねる前提なので、合わない
- Bad, because 使わない段が並ぶ

### DOM の順で決め、決まらないものだけ 10 刻みのトークンにする — 採用

- Good, because ポップアップの重なりを Base UI に任せられる
- Good, because 値が小さく、Tailwind（`z-10`〜`z-50`）と同じ刻みなので読みやすい
- Good, because 間に 9 つまで差し込める
- Bad, because 層を足すと、既存の値を上げ直すことがある

### 同じく DOM の順で決め、100 刻みのトークンにする

- Good, because 間に差し込める余地が大きい
- Bad, because 大きな値は、ページ全体の重なりで外の z-index に勝つためのもので、`#root` で区切っているこのアプリでは意味が無い
- Bad, because 比べる層が少なく、10 刻みで足りる

### 同じく DOM の順で決め、1 刻みのトークンにする（トーストを作ったときの形）

- Good, because 値がいちばん小さい
- Bad, because 間に層を足すと、上にある値を全部振り直す

## 補足情報 (More Information)

- 関係する ADR: ライブラリ関連/ADR-03（部品に Base UI と CSS Modules を採用）
