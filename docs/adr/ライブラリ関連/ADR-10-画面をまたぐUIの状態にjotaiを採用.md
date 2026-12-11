---
status: accepted
date: 2026-12-11
scope: client
decision-makers: zui
consulted: Claude
informed:
---

# 画面をまたぐ UI の状態に jotai を採用

## 背景と課題 (Context and Problem Statement)

FE の状態は、置き場所ごとに持ち方が決まっている。サーバーのデータは TanStack Query だけが持つ（設計関連/ADR-12）。共有したいものや、戻るで戻したいもの（選んでいるタブなど）は、TanStack Router の URL の search に置く。部品の中だけで済むものは `useState` で持つ。

残るのは、画面をまたぐ UI の状態（入力の下書き、開いているパネルなど）である。URL に出さずに読み込み直しでも残したいもの（入力の下書きなど）も、ここに入る。小さな値がいくつかあるだけで、API の応答のような大きなオブジェクトは持たない。これを持つライブラリを決める。

これまでは zustand を使う前提だったが、選んだ理由と比べた候補は、どこにも残っていなかった。

## 決定要因 (Decision Drivers)

- Transition と噛み合うこと。設計関連/ADR-12 は、キーが変わるあいだ前の画面を残すときに `startTransition` で包むとしている。その値を状態のライブラリに置いても、同じ書き方が効くこと
- テストと Storybook で、状態を毎回まっさらにできること。後片付けを書かずに済むこと
- ルートの `beforeLoad`（React の外）から、状態を読めること
- 小さな値を、そのまま小さく持てること。値ごとに、読む部品だけが描き直されること
- 状態の置き場所を、検査で守れること
- 開発のときに、値と変化を見る道具があること

## 検討した選択肢 (Considered Options)

- jotai
- zustand
- TanStack Store
- ライブラリを使わない（`useState` を親に上げる、Context）

## 決定 (Decision Outcome)

**選択: jotai**

決め手は、**Transition と噛み合う**こと。部品が値を読む仕組みが、zustand と TanStack Store は `useSyncExternalStore`、jotai の標準の `useAtomValue` は `useReducer` である（jotai 3.1.0 の配布物で確かめた）。`useSyncExternalStore` で読む値は、`startTransition` の中で書き換えても同期の更新になり、前の画面を残せない（React の `useSyncExternalStore` の docs）。jotai なら、設計関連/ADR-12 の書き方がそのまま効く。

小さな値を atom で 1 つずつ持つ作りも、この使い道に合う。

### 置き場所と書き方

- atom は `src/client/atoms/<機能>/<atom の名前>.ts` に置く。機能のフォルダの名前は `components/features/<機能>/` とそろえ、atom と部品を同じ名前で探せるようにする
  - 部品や機能のフォルダの中に置かず、`atoms/` に集める。画面をまたぐ状態は、いくつもの機能から読む。`components/features/<機能>/` に置くと、機能同士で読み合うのを止める `lint:deps` の `features-not-to-other-features` のために、ほかの機能から読めなくなる。ルートの `beforeLoad` からも、ストア越しに読む
  - フォルダの名前は `atoms/` にする。`hooks/` に hook、`utils/` に純粋な関数を置くのと同じく、中に何が入っているかで名前を付ける。中身は jotai の atom だけで、どのファイルも名前を `〜Atom` で終える
  - `jotai/` は採らない。中身でなくライブラリの名前になり、ライブラリを替えると名前も替わる。`import ... from "jotai/vanilla"` と `#/client/jotai/...` が並ぶと、どちらがライブラリでどちらが自分たちのコードか読み間違えやすい
  - `states/` は採らない。状態は TanStack Query・URL の search・`useState`・atom の 4 か所に分けて持つので、`states/` だと状態なら何でも置く場所に読め、何でも入る置き場になる
  - `stores/` は採らない。zustand のときの名前で、jotai では「ストア」は `createStore()` で作る値の入れ物（`atomStore`）を指す。atom を置くフォルダに付けると、2 つを取り違える
  - 1 ファイルに、基になる atom を 1 つ置く。それだけを読み書きする派生の atom と書き込み専用の atom は、同じファイルに置いてよい。2 つ以上の atom にまたがる atom は、その名前で別のファイルにする
  - atom が 1 つだけでも、フォルダを切る。あとで移すと、import のパスが全部変わるため
  - フォルダを機能ごとに作り、ファイルを `atoms.ts` にまとめる形は採らない。同じ名前のファイルが並び、エディタのタブとファイル名の検索で見分けられないため
  - 機能に属さない、アプリ全体の UI の状態（共通のエラーのダイアログなど）も、その UI の名前でフォルダを切る（`errorDialog/`）。`common/`・`app/` は作らない。何が入るか名前から読めず、何でも入る置き場になるため
- 更新に決まりがあるときは、基になる atom を export せず、読み取り用の atom と書き込み専用の atom だけを出す
- 使うのは `atom`（値を持つもの・派生・書き込み専用）、`atomWithReset`、`atomWithStorage`。ID ごとの値は、1 つの atom の中に ID を鍵にしたオブジェクトで持ち、jotai-family（jotai 3 で `atomFamily` が移った先）は入れない。`selectAtom`・`splitAtom` も、派生の atom で書けるので使わない
- `atomWithStorage` の storage は sessionStorage にする。localStorage は、タブを 2 つ開くと 1 つの値を奪い合い、送らなかった入力が端末に残り続けるため。ブラウザを閉じても残す理由があるものだけ、localStorage にする
  - キーは、storage ごとに `constants/sessionStorage.ts`（localStorage なら `constants/localStorage.ts`）に並べる。アプリが storage に置くものを 1 か所で見渡せるようにし、キーが重ならないようにするため。キーの頭には `ai-chat:` を付ける。開発中の `localhost:5173` のように、同じオリジンのほかのアプリと storage を共有することがあるため
- ストアは `createStore()` で作って jotai の `Provider` に渡し、ルーターの context にも `atomStore` として渡す。`queryClient` と同じ扱いにする。jotai は `Provider` が無くても、中に 1 つだけ持つ既定のストアで動くが、使わない。既定のストアはテストの間で値が残り、全部を初期値に戻す手段も無いため
- テストは、毎回 `createStore()` で新しいストアを作る。Storybook は、ストアを渡さない `Provider` で包み、ストーリーごとに新しいストアを作らせる

### Async React と合わせる

- atom の値を `useSuspenseQuery` のキーに使うときは、書き換えを `startTransition` で包む
- 部品は `useAtomValue`・`useSetAtom`・`useAtom` で読む。jotai 3 で増えた `useAtomValueRawSync` は `useSyncExternalStore` で読むので、使わない
- 入力の atom から重い描画が走るときは、`useDeferredValue` で受ける
- 楽観的な更新は `useOptimistic` で行い、atom で行わない。API は atom から呼ばず、mutation を Action から呼ぶ
- 非同期の atom は使わない。サーバーのデータは TanStack Query だけが持つため。同じ理由で、jotai-tanstack-query・`unwrap`・jotai-eager も使わない

### devtools

開発のときだけ、jotai-devtools で atom の値と変化を見る。本番のバンドルには入れない。

- devtools は、読み込んだときに jotai の `createStore` を差し替え、そのあとに作ったストアの中だけを見られる。ストアをあとから devtools につなぐ API も無い。そのため、ストアを作る前に読み込みを待つ。遅れて読み込むと、devtools は開くが atom が 1 つも出ない
  - 読み込みは、`App.tsx` の `createStore()` のすぐ上に直に書く。devtools の部品の一部ではなく、App の初期化の手順のため。`utils/` は純粋な関数の置き場で、部品のフォルダの `utils/` はその部品だけが読むので、どちらにも切り出さない
- 名前の無い atom は devtools で `<unlabeled-atom40>` のように出る。そのため、値を持つ基の atom も含めて、atom には全部 `debugLabel` を手で付ける
  - 名前を自動で付ける Babel の plugin（jotai 3 で jotai 本体から jotai-babel に移った）は入れない。`@vitejs/plugin-react` 6 は Babel をやめて oxc で変換していて、Babel の plugin を渡す口が無い。入れるには `@rolldown/plugin-babel` と `@babel/core` を足し、ファイルにもう一度 Babel を通すことになる。SWC の plugin も同じ理由で使えない

### 結果 (Consequences)

- Good, because 設計関連/ADR-12 の Transition の書き方が、atom に置いた値にもそのまま効く
- Good, because テストと Storybook は、ストアを毎回作るだけで、値が混ざらない。後片付けを書かない（storage に置く atom は、テストの準備で storage を消す）
- Good, because ルートの `beforeLoad` から、context の `atomStore` で atom を読み書きできる
- Good, because 値を atom ごとに持つので、読む部品だけが描き直される。セレクターを書かずに済む
- Bad, because どこでも `atom()` を書けるので、atom が部品の中に散らばりやすい。`lint:deps` で、atom を作る口（`jotai`・`jotai/vanilla`・`jotai/utils`・`jotai/vanilla/utils`）を `atoms/` の外から読めないようにして防ぐ
- Bad, because jotai 3 は 2026-09 に出たばかりで、jotai 2 の記事のコード（`atomFamily`・`loadable` など、jotai 3 で別のパッケージに移ったもの）がそのまま動かないことがある
- Bad, because jotai-devtools はまだ 0.x で、画面の部品に Mantine を抱えていて大きい。開発のときに読み込むたびに、コンソールに予告の警告が出る
- Bad, because `debugLabel` を atom ごとに手で書く

### 確認方法 (Confirmation)

- `lint:deps` の `atoms-only-in-atoms` が、`atoms/` の外（`App.tsx` と `routes/__root.tsx`、テストとテストの準備を除く）で atom を作る口を読むと止める。`atoms-not-to-upper` が、atom から `api/`・`hooks/`・`components/`・`routes/` を読むと止める
- `lint:deps` の `jotai-devtools-only-in-app-and-provider` が、devtools を読む場所を `App.tsx`（ストアを作る前の読み込み）と devtools の部品に絞る
- lint の `no-restricted-imports` が、`jotai`・`jotai/react`・`jotai/vanilla` から読む `useAtomValueRawSync` と `getDefaultStore` を止める
- 本番のビルドに jotai-devtools が入っていないことは、ビルドの成果物で確かめた。依存を上げたときは、見直す

## 各選択肢の評価 (Pros and Cons of the Options)

### jotai — 採用

値を atom という小さな単位で持ち、atom から atom を作って組み立てる。

- Good, because 標準の `useAtomValue` が `useReducer` で読むので、Transition と噛み合う
- Good, because `createStore()` でストアを何個でも作れ、テストと Storybook で毎回まっさらにできる
- Good, because ストアの `get`・`set` で、React の外からも読み書きできる
- Good, because devtools がある。jotai-devtools 0.15.1 は、依存も含めて peer で React 19 を許し、React 19.3 と jotai 3.1.0 のもとで、ブラウザで動くことを確かめた
- Bad, because atom を書ける場所に制限が無く、散らばりやすい（検査で止める）
- Bad, because 非同期の atom や `atomFamily` など機能が多く、どれを使うかを決めておく必要がある

### zustand

1 つのストアに値をまとめて持ち、セレクターで一部を読む。

- Good, because ストアを丸ごと見れば、どんな値があるか一目でわかる
- Good, because Redux DevTools の拡張機能につなぐ middleware が、本体に入っている
- Bad, because `useSyncExternalStore` で読むので、`startTransition` の中で書き換えても前の画面を残せない。設計関連/ADR-12 の書き方が、ストアに置いた値には効かない
- Bad, because ストアがモジュールに 1 つだけで、テストと Storybook のあいだで値が残る。テストごとに初期値へ戻す後片付けが要る
- Bad, because 描き直しを減らすには、セレクターや `useShallow` を部品ごとに書く

### TanStack Store

TanStack の各ライブラリ（Router・Form など）が中で使う、値を持つ部品。Router が依存していて、すでに入っている。

- Good, because 追加の依存が無く、FE のライブラリを TanStack にそろえられる
- Bad, because `useSyncExternalStore` で読むので、zustand と同じく Transition と噛み合わない
- Bad, because 0.x で、アプリの状態を持つ道具として単体で使う docs と例が少ない

### ライブラリを使わない（`useState` を親に上げる、Context）

- Good, because 依存が増えない
- Bad, because 画面をまたぐ値は、ルートの上まで上げることになり、受け渡しが長くなる
- Bad, because Context は、値が変わると読んでいる部品がまとめて描き直される。値ごとに Context を分けると、Provider が並ぶ
- Bad, because ルートの `beforeLoad`（React の外）から読めない

ほかに、valtio（オブジェクトを書き換えて使う。値を書き換えずに新しく作る、このリポジトリの書き方と合わない）、XState Store（イベントで状態を動かす考え方を持ち込むことになり、小さな値には重い）、nanostores（どのフレームワークでも使える作りが、React だけのこのリポジトリでは要らない）、Redux Toolkit（この量の状態には大きすぎる）も外した。

## 補足情報 (More Information)

- 確かめた版: jotai 3.1.0、jotai-devtools 0.15.1、React 19.3.1（2026-12-11）
- [jotai](https://jotai.org/)・[jotai-devtools](https://github.com/jotaijs/jotai-devtools)・[Jotai 3.0 の InfoQ の記事](https://www.infoq.com/news/2026/09/jotai-3-released/)
- React: [useSyncExternalStore](https://react.dev/reference/react/useSyncExternalStore)（Transition の中で書き換えたときの動き）
- [Jotaiで複雑なフロントエンドを構築する実践テクニック](https://ics.media/entry/261210/)（読み取りと書き込みの atom を分け、基になる atom を外に出さない考え方。atom は機能のフォルダに置いているが、ここでは `atoms/` に集める）
- 関係する ADR: 設計関連/ADR-12（FE は Async React に沿った作りにする）
