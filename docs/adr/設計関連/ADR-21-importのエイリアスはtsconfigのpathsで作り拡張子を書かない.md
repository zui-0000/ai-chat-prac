---
status: accepted
date: 2026-12-26
scope: all
decision-makers: zui
consulted: Claude
informed:
---

# import のエイリアスは tsconfig の paths で作り拡張子を書かない

## 背景と課題 (Context and Problem Statement)

`src` の下のファイルは、`package.json` の `imports` で作ったエイリアス（`#/`）で読んでいた。

`imports` は Node.js の仕組みで、`"#/*": "./src/*"` の `*` を文字のまま置き換えるだけである。拡張子も `/index` も補わず、TypeScript もこれに従う。そのため、`#/client/components/ui/Button/index.tsx` のように、いつもファイルの名前の終わりまで書いていた。

これまで `paths` を使わなかったのは、1 つの tsconfig で、Void が生成する `paths`（`void/db`・`@schema` など）を引き継いでいたから。`paths` は混ざらず丸ごと上書きされるので、足すには Void の分を写し、FE のコードにもその分を持たせることになる。アプリを分け（ADR-20）、写すのが `apps/server` だけで済むようになったので、決め直す。

## 決定要因 (Decision Drivers)

- 拡張子と `/index` を書かずに読めること
- 型チェック・ビルド・開発サーバー・テスト・Storybook・import の検査の、どれでも同じ書き方で解決できること
- アプリの中のファイルか、共有のパッケージかが、書き方で分かること
- 共有のパッケージが、どのアプリから読まれても、自分の `src` を指すこと

## 検討した選択肢 (Considered Options)

- tsconfig の `paths` で、アプリの中は `~/`、共有のパッケージは `@/` にする
- アプリの中だけ `~/` にし、共有のパッケージは元の名前（`@ai-chat/contract`）で読む
- `package.json` の `imports`（`#/`）のまま、拡張子まで書く（これまで）
- `imports` の置き換え先を配列にして、拡張子を順に試させる
- `#/` の名前のまま、tsconfig の `paths` に移す

## 決定 (Decision Outcome)

**選択: tsconfig の `paths` で、アプリの中は `~/`、共有のパッケージは `@/` にする**

決め手は、**`paths` なら拡張子と `/index` が補われ、Vite も同じ設定を読むので、TypeScript と Vite で 2 度書かずに済む**こと。

| 読むもの             | 書き方                           | 決める場所                     |
| -------------------- | -------------------------------- | ------------------------------ |
| アプリの `src`       | `~/`（`~/components/ui/Button`） | `tsconfig.app.json` の `paths` |
| 共有のパッケージ     | `@/<パッケージ>`（`@/contract`） | `tsconfig.app.json` の `paths` |
| 共有のパッケージの中 | `#/`（`#/shared/model/UuidV7`）  | `package.json` の `imports`    |

- Vite は `resolve.tsconfigPaths` で `paths` を読む。`resolve.alias` には書かない
- `paths` には `"@/*"` とまとめず、パッケージごとに書く。読んでよいパッケージが分かり、中のファイルを直に読むこともできない
- 共有のパッケージの中だけは、`imports` の `#/` を残す。アプリは契約をソースのまま読むので、契約の中で `~/` を使うと、読む側のアプリの `src` を指してしまう。`imports` は、そのファイルがあるパッケージの `package.json` で解決される。契約は `.ts` だけなので、置き換え先を `./src/*.ts` にすれば、拡張子を書かずに済む
- 書かない拡張子は `.ts`・`.tsx`・`.js`・`.jsx`。CSS などは、`~/styles/main.css` のように拡張子まで書く
- 共有のパッケージは、元の名前のまま `package.json` の依存にも書いておく。何に依存しているかが残り、pnpm と Vite+ もパッケージのつながりをここから知る
- `.ts` などの拡張子・`/index`・`../../`・元のパッケージの名前（`@ai-chat/contract`）での import は、lint で止める

### 結果 (Consequences)

- Good, because import が短くなり、`index.tsx` かどうかを書く側が気にしなくてよい
- Good, because 先頭が `~/`・`@/`・`#/` のどれかで、アプリの中か、共有のパッケージか、パッケージ自身の中かが分かる
- Bad, because `apps/server` では、Void が生成する `paths` を自分たちの tsconfig に写す。キューや認証など、`paths` の増える Void の機能を足したら、その分も写す
- Bad, because Vite は、tsconfig の `include` に入らないファイルに `paths` を当てない。`.mdx` のように、TypeScript が見ないファイルも `include` に書く
- Bad, because `#/` ではフォルダを読めず、`#/` で読むときは `index.ts` を通さずにファイルを直に読む（相対パスの `./shared/errors` は、これまでどおりフォルダで読める）

### 確認方法 (Confirmation)

- `vp check` の `no-restricted-imports` が、拡張子・`/index`・`../../`・`@ai-chat/*` の import を止めること
- `vp run typecheck`・`vp run build`・`vp run test`・`vp run build-storybook` が通ること

## 各選択肢の評価 (Pros and Cons of the Options)

### `paths` で、アプリの中は `~/`、共有のパッケージは `@/` にする — 採用

- Good, because TypeScript と Vite が同じ設定を読む
- Good, because `~/` は React Router や Nuxt のひな形も使っていて、見慣れた書き方である
- Neutral, because `@/` を自分の `src` の意味で使うひな形も多い。ここでは共有のパッケージの意味にそろえる
- Bad, because `paths` は TypeScript と、それを読む道具の中だけの決まりで、Node.js でそのまま動かすファイルには使えない

### アプリの中だけ `~/` にし、共有のパッケージは元の名前で読む

- Good, because `package.json` の依存に書いた名前のまま読め、`paths` に足すものが減る
- Bad, because ライブラリ（`@orpc/contract` など）と同じ形の名前なので、自分たちのパッケージかどうかを、書き方で見分けられない

### `imports`（`#/`）のまま、拡張子まで書く

- Good, because Node.js の標準の仕組みで、道具ごとの設定が要らない
- Good, because Void の `paths` と関わらない
- Bad, because 部品を 1 つ読むたびに `/index.tsx` まで書く。`.ts` を `.tsx` に変えると、読む側も全部直す

### `imports` の置き換え先を配列にする

`"#/*": ["./src/*.ts", "./src/*.tsx", "./src/*/index.tsx"]` のように並べる。

- Good, because `#/` のまま、拡張子を書かずに済み、型チェックは通る
- Bad, because ビルドが落ちる。TypeScript は配列を順に試すが、Vite は先頭しか見ない

### `#/` の名前のまま、`paths` に移す

- Good, because 前からある import の先頭を書き換えずに済み、型チェックは通る
- Bad, because ビルドが落ちる。Vite は `#` で始まる名前を、先に `imports` として探し、見つからないと止まる

## 補足情報 (More Information)

- 関係する ADR: ADR-20（FE と BE を別のアプリに分け 1 つの Worker で配る）
- Node.js の `imports`: [Subpath imports](https://nodejs.org/api/packages.html#subpath-imports)
