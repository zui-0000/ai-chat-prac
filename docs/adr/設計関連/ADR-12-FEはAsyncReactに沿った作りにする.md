---
status: accepted
date: 2026-12-09
scope: client
decision-makers: zui
consulted: Claude
informed:
---

# FE は Async React に沿った作りにする

## 背景と課題 (Context and Problem Statement)

FE には、データの取得・更新・待ちの表示をどう書くかの方針が無い。仮の画面（`pages/Chat`）は、部品の中で `useQuery` を使い、取れるまでは何も描かない（待ちと失敗の表示が無い）。これからメッセージの一覧・会話の一覧・送信・返答の画面を作るので、書き方がそれぞれでばらつく前に、非同期の扱いの方針を決める。

Async React は、React Conf 2025 で Ricky Hanlon が示した書き方である。ルーティング・データの取得・見た目の部品が最初から非同期に対応し、Transition・Suspense・楽観的な更新（`useOptimistic`）を組み合わせる。通信が速ければ待ちの表示を出さず、遅いときだけ出す。待ちと失敗は、部品ごとの分岐でなく、境界（Suspense と Error Boundary）で受ける。

使っているライブラリは、この書き方に対応している。

- TanStack Query の `useSuspenseQuery` は、取得中は Suspense に、失敗は Error Boundary に任せ、部品には取れたデータだけを渡す
- TanStack Router は、遷移をいつも React の `startTransition` の中で確定させる。ルートの `pendingComponent` が Suspense の、`errorComponent` が Error Boundary の受け口になる
- React 19 の Action（Transition の中で動く async の関数）と `useOptimistic` で、送信中の表示と楽観的な更新を書ける

## 決定要因 (Decision Drivers)

- 部品が、取得中・失敗・取れたの 3 つを毎回描き分けずに済むこと
- 速い通信で待ちの表示が一瞬だけ出て、ちらつかないこと
- 待ちと失敗の表示を、画面ごとに 1 か所で決められること
- 送ったものをすぐ画面に出しつつ、失敗したときに確実に元へ戻ること
- 使っているライブラリ（TanStack Query・TanStack Router・React 19）の作りに逆らわないこと

## 検討した選択肢 (Considered Options)

- Async React に沿う
- 部品の中で `useQuery` の `isPending`・`isError` を見て描き分ける
- ルートの定義（`createFileRoute`）の `loader` で全部取り、部品は `useLoaderData` だけで読む
- 楽観的な更新は TanStack Query のやり方（`onMutate` でキャッシュを書き換える、`variables` で描く）で行う

## 決定 (Decision Outcome)

**選択: Async React に沿う**

決め手は、**待ちと失敗を境界に任せ、部品は取れたデータだけを描けば済む**こと。速いときに待ちを出さないことも、境界と Transition の作りから自然に出てくる。

- 取得は `useSuspenseQuery` を基本にする。ルートの `loader` でも同じ `queryOptions` で先に取り、遷移の前に取り始める
- 待ちは Suspense の境界（ルートの `pendingComponent`、画面の中の区切りに置く `<Suspense>`）で、失敗は Error Boundary（ルートの `errorComponent`、画面の中の区切りに置く `ErrorBoundary`）で受ける
- 画面の中の区切りの Error Boundary は `react-error-boundary` を使う。`onReset` に Query の境界の解除（`useQueryErrorResetBoundary` の `reset`）を渡せば、やり直しが 1 つの呼び出しで済む。TanStack Router の `CatchBoundary` は、`reset()` が境界を閉じるだけで、Query の解除を区切りごとに自分で組むことになる
- 待ちの表示は、境界が出す。通信が速いときは何も出さず、遅いときだけ出す。前の画面を残したいとき（キーが変わるとき）は Transition で包み、入力に合わせて重い描画が走るときは `useDeferredValue` で重い描画だけを遅らせる（重い描画をタイマーのデバウンスで遅らせない。通信を減らしたいときは別に考える）。表示までの間と残す時間は、エージェント用の決まりで決める
- 更新は、mutation を Action の中から呼ぶ。結果がほぼ決まっていてすぐ見せたいもの（送ったメッセージなど）は、`useOptimistic` で先に出す。結果をサーバーが決めるもの（AI の返答など）は先に出さない
- 見た目の部品（`components/ui/`）のうち、押したあと待ちが出る操作を受けるものは、その操作を `action` の props で受け、Transition と待ちの印を部品の中で持つ
- 条件で取得を止めたいときは、まず条件を親に上げ、描くかどうかで決める。それで済まないときだけ `useQuery` と `enabled` を使う

仮の画面（`pages/Chat`）の `useQuery` は、メッセージの画面を作るときにこの形に合わせる。`react-error-boundary` も、区切りの境界が初めて要るときに入れる。

### 結果 (Consequences)

- Good, because 部品は取れたデータだけを扱い、`undefined` を含む型や、取得中・失敗の分岐を持たない
- Good, because 速い通信では待ちの表示を出さず、ちらつかない
- Good, because 待ちと失敗の表示が境界に集まり、画面ごとに 1 か所で決まる
- Good, because `useOptimistic` は Action が終われば先に出した値を捨てるので、失敗したときに戻す処理を書かずに済む
- Bad, because 1 つの部品の中で `useSuspenseQuery` を並べると、順に取られる。並べて取りたいときは、`loader` で先に取るか `useSuspenseQueries` を使う
- Bad, because `useSuspenseQuery` では `enabled`・`placeholderData` が使えず、条件で止めるときや前の値を残すときは、書き方を変える（親に上げる、Transition で包む）
- Bad, because Transition と Suspense の動き（どこで前の画面が残り、どこで待ちが出るか）を、書く人が知っている必要がある

### 確認方法 (Confirmation)

検査では止められない。部品と hook を書くときと、PR のレビューで確かめる。

## 各選択肢の評価 (Pros and Cons of the Options)

### Async React に沿う — 採用

- Good, because 使っているライブラリが、どれもこの書き方に合わせた口（`useSuspenseQuery`・`pendingComponent`・`errorComponent`・Action）を持っている
- Good, because 待ちを出すかどうかを、React と Router が時間で決めてくれる
- Bad, because 失敗からのやり直しに、Query の Error Boundary の解除（`useQueryErrorResetBoundary`）と Router の読み直し（`router.invalidate()`）の 2 つを組み合わせる必要がある

### 部品の中で `useQuery` の `isPending`・`isError` を見て描き分ける

TanStack Query のいちばん基本の書き方。部品が取得の状態を見て、読み込みの表示・エラー・中身を描き分ける。

- Good, because よく知られた書き方で、部品の中だけで読める
- Good, because `enabled`・`placeholderData` がそのまま使える
- Bad, because 取得中・失敗の分岐が、データを読む部品のすべてに散る
- Bad, because 通信が速くても、読み込みの表示が一瞬出てちらつく。出さないようにするには、部品ごとに時間を測る処理が要る
- Bad, because 親と子がそれぞれ読み込みの表示を出し、画面の中に待ちの表示がいくつも並ぶ

### ルートの定義（`createFileRoute`）の `loader` で全部取り、部品は `useLoaderData` だけで読む

取得をルートに集め、部品は `loader` が返したものを読むだけにする。

- Good, because 遷移の前に全部取れていて、部品の中で取得が始まらない
- Bad, because Query のキャッシュの無効化と取り直しが、部品に届かない。更新のあとはルートごと読み直すことになる
- Bad, because 画面の中の一部だけを待つ（区切りごとに Suspense を置く）ことができない
- Bad, because ルートが無い場所（ダイアログの中など）で取るときに、別の書き方が要る

`loader` で先に取ること自体は、採用した案でも使う。違うのは、部品が読むのを `useSuspenseQuery` にして、Query のキャッシュを通すところ。

### 楽観的な更新は TanStack Query のやり方（`onMutate` でキャッシュを書き換える、`variables` で描く）で行う

TanStack Query の docs が案内する 2 つのやり方。`onMutate` でキャッシュに先に書き、失敗したら写しで書き戻す。または、mutation の `variables` を送信中だけ描く。比べる軸は、先に出した値の置き場所と、失敗したときの戻し方。

- Good, because キャッシュを書き換えると、同じデータを読む部品のどこにでも、まとめて先に出せる
- Bad, because キャッシュを書き換えるときは、写しを取って `onError` で書き戻す処理と、裏の取り直しに上書きされないよう止める処理（`cancelQueries`）を自分で書く
- Bad, because どちらのやり方も Transition の外で動き、送信中の表示を、ほかの待ち（遷移など）と同じ仕組みで扱えない

`useOptimistic` は、先に出した値が使う部品の中にしか出ない。会話の名前のように、何か所にも出るデータを先に変えたいときは、キャッシュを書き換えてよい。

## 補足情報 (More Information)

- [Async React のデモ](https://github.com/rickhanlonii/async-react)
- React: [useTransition](https://react.dev/reference/react/useTransition)・[useOptimistic](https://react.dev/reference/react/useOptimistic)・[useDeferredValue](https://react.dev/reference/react/useDeferredValue)・[Suspense](https://react.dev/reference/react/Suspense)
- TanStack Query: [Suspense](https://tanstack.com/query/latest/docs/framework/react/guides/suspense)・[Optimistic Updates](https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates)
- TanStack Router: [External Data Loading](https://tanstack.com/router/latest/docs/framework/react/guide/external-data-loading)（Query と組み合わせたときの、失敗からのやり直しもここにある）
- [react-error-boundary](https://github.com/bvaughn/react-error-boundary)（TanStack Query の docs の `useQueryErrorResetBoundary` の例も、これと組み合わせている）
- 関係する ADR: ADR-01（API は oRPC の契約から作る）、ADR-11（部品の名前は shadcn を手本にする）
