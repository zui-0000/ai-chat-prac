# atoms

画面をまたぐ UI の状態（入力の下書き、開いているパネルなど）を、jotai の atom で置くフォルダ。サーバーのデータは TanStack Query が持つので、ここに置かない。

決めたことの理由は、次の ADR にある。

- jotai を選んだ理由と、ストア・devtools の決めごと: [ライブラリ関連/ADR-10（画面をまたぐ UI の状態に jotai を採用）](../../../../../docs/adr/ライブラリ関連/ADR-10-画面をまたぐUIの状態にjotaiを採用.md)
- フォルダの名前: [設計関連/ADR-15（atom のフォルダの名前は atoms にする）](../../../../../docs/adr/設計関連/ADR-15-atomのフォルダの名前はatomsにする.md)
- フォルダの中の分け方: [設計関連/ADR-18（atom は機能ごとのフォルダに atom ごとのファイルで置く）](../../../../../docs/adr/設計関連/ADR-18-atomは機能ごとのフォルダにatomごとのファイルで置く.md)
- storage の選び方: [設計関連/ADR-16（読み込み直しで残す UI の状態は sessionStorage に置く）](../../../../../docs/adr/設計関連/ADR-16-読み込み直しで残すUIの状態はsessionStorageに置く.md)
- ブラウザに置く値のキーの置き場所: [設計関連/ADR-17（ブラウザに置く値のキーは置き場所ごとに constants に集める）](../../../../../docs/adr/設計関連/ADR-17-ブラウザに置く値のキーは置き場所ごとにconstantsに集める.md)
- ブラウザに置く値のキーの書き方: [設計関連/ADR-19（ブラウザに置く値のキーは ai-chat. を頭に付けロウワーキャメルで書く）](../../../../../docs/adr/設計関連/ADR-19-ブラウザに置く値のキーはai-chat.を頭に付けロウワーキャメルで書く.md)

## 置き方

```text
atoms/
├── chat/
│   ├── chatDraftAtom.ts
│   └── __tests__/chatDraftAtom.test.ts
└── sidebar/
    ├── isSidebarOpenAtom.ts
    ├── sidebarWidthAtom.ts
    └── resetSidebarAtom.ts      2 つの atom にまたがる書き込み専用の atom
```

- `atoms/<機能>/<atom の名前>.ts` に置く。機能の名前は `components/features/<機能>/` と同じにし、書き方はロウワーキャメルにする（`features/Chat/` なら `atoms/chat/`）。atom が 1 つだけでも、フォルダを切る
- 機能のフォルダの中でなく、ここに集める。画面をまたぐ状態は、いくつもの機能から読む。`components/features/<機能>/` に置くと、機能同士で読み合うのを止める `lint:deps` の `features-not-to-other-features` のために、ほかの機能から読めなくなるため
- 機能に属さない、アプリ全体の UI の状態（共通のエラーのダイアログなど）も、その UI の名前でフォルダを切る（`errorDialog/`）。`common/`・`app/` のような、何が入るか読めない名前にしない
- 一緒に変わる値（ダイアログを開いているかと、出す文言など）は、atom を分けず 1 つにまとめる（`{ message: string } | null` の `null` を閉じているとする）
- 1 ファイルに、基になる atom を 1 つ置く。それだけを読む派生の atom と、それだけを書く書き込み専用の atom は、同じファイルに置いてよい
- 2 つ以上の atom にまたがる atom は、その atom の名前で別のファイルにし、同じフォルダに置く
- 更新に決まりがあるとき（長さをそろえる、いくつかをまとめて変える）は、基になる atom を export せず、読み取り用と書き込み専用の atom だけを出す（`chat/chatDraftAtom.ts`）
- テストは atom ごとに書き、そのフォルダの `__tests__/` に置く。値を持つだけの atom も、最初の値を読むテストを書く

## 名前

- atom は `〜Atom` で終える。真偽値は `is` で始める（`isSidebarOpenAtom`）
- 名前から機能や UI の名前を外さない（`sidebar/` の中でも `isOpenAtom` にしない）。使う側では名前しか見えないため
- 書き込み専用の atom は、何をするかの動詞から始める（`clearChatDraftAtom`）
- atom には、devtools で見分けられるよう `debugLabel` に同じ名前を付ける（export しない atom も）

## 置かないもの

- API の応答や、それを写したもの
- 非同期の atom（Promise を返す atom）
- 部品の中だけで済む状態（`useState` で持つ）
- 共有したい状態や、戻るで戻したい状態（URL の search に置く）
