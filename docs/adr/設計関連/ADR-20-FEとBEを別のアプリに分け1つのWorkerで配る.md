---
status: accepted
date: 2026-12-26
scope: all
decision-makers: zui
consulted: Claude
informed:
---

# FE と BE を別のアプリに分け 1 つの Worker で配る

## 背景と課題 (Context and Problem Statement)

ライブラリ関連/ADR-01 では、1 つの Void のアプリ（`apps/web`）の中を、`src/client`（FE）と `src/server`（BE）に分けていた。画面とサーバーのコードを 1 つのプロジェクトに書くのは、Void の標準の形である。

1 つのアプリなので、依存・tsconfig・`vite.config.ts` を FE と BE で共有していた。FE の型に Workers の型が、BE の型に DOM の型が混ざり、テストも設定の中で 2 つに分けていた。FE から BE のコードを読めてしまうので、それを止める検査のルールも要った。`apps/web` という名前から、中に BE があることも読み取れない。

この ADR は、ライブラリ関連/ADR-01 のうち、置き場所と、Void が読む範囲（`sourceDir`）の行を置き換える。土台に Void を使い、1 つの Worker にまとめて配るという決定は変えない。ライブラリ関連/ADR-01 で選ばなかった「FE と BE を別のアプリにする」は、別々にデプロイする形のことで、ここで分けるのはフォルダとパッケージだけである。

## 決定要因 (Decision Drivers)

- FE と BE の境目が、フォルダと `package.json` を見れば分かること
- FE と BE を別々の人が進めても、触る場所と設定がぶつかりにくいこと
- `void deploy` の 1 つで、画面と API を配れること（ライブラリ関連/ADR-01 の決め手）
- 画面と API が同じオリジンのままで、CORS の設定が要らないこと

## 検討した選択肢 (Considered Options)

- アプリを `apps/web` と `apps/server` に分け、`apps/server` の Worker が画面も配る
- 1 つのアプリのまま、中を `src/client` と `src/server` に分ける（これまで）
- アプリを分け、別々にデプロイする

## 決定 (Decision Outcome)

**選択: アプリを `apps/web` と `apps/server` に分け、`apps/server` の Worker が画面も配る**

決め手は、**境目をアプリの単位にしながら、1 つの Worker・1 つのオリジンで配る良さを残せる**こと。

Void の使い方としては、1 つのプロジェクトにまとめる標準の形のほうが素直である。それでも分けるのは、Void に沿うことより、開発するときの分かりやすさを取ったため。どこを触ればよいかがアプリの単位で決まり、チームで FE と BE を分担しやすい。

- FE は `apps/web/src/` に置く。Void を使わない、Vite と React の SPA にする
- BE は `apps/server/src/` に置く。Void のアプリはこちらで、`sourceDir` は `src` にする。TanStack Router のルートは別のアプリにあるので、Void の API のルートとぶつからない
- `apps/server` は、`apps/web` のビルドの出力を `publicDir` として読み、Worker の静的ファイルに入れる。`apps/server` のビルドは、`apps/web` のビルドを先に走らせる
- 開発サーバーは 2 つ立てる。ブラウザで開くのは `apps/web` だけで、画面はこれまでどおりローカル Mock Server と疎通する（ADR-02）。`apps/server` は、BE を作りながら curl などで直に呼ぶために立てる。MSW が受けなかった `/rpc` は `apps/server` に中継する。中継しないと、`apps/web` の開発サーバーが `index.html` を 200 で返し、BE にも無い API を呼んだときに 404 にならない
- 画面の URL（`/about` など）を直に開いたときに `index.html` を返すのは、Void の既定に任せ、`routing.notFound` は書かない。`single-page-application` を指定すると、無くなった JS や BE に無い `/rpc` にまで `index.html` を 200 で返すようになる
- FE と BE の間の API の契約は、これまでどおり `packages/contract` に置く

### 結果 (Consequences)

- Good, because FE と BE が、依存・tsconfig・`vite.config.ts`・テストの設定を別々に持ち、それぞれ自分の分だけになる。片方の設定を変えても、もう片方に響かない
- Good, because FE から BE のコードに届くエイリアスも依存も無くなり、FE と BE の間の import を止める検査のルールが要らなくなる。相対パスで読もうとしても、`../../` の import は lint で止まる（ADR-21）
- Good, because デプロイは 1 回のままで、CORS の設定も要らない
- Bad, because Void の標準の形から外れる。docs の例を読み替えることになり、FE では `void/client`（型付きの `fetch` や認証のクライアント）を使えない
- Bad, because 2 つのアプリをつなぐ設定（`publicDir`・ビルドの順番・`void deploy` のビルドのコマンド・開発サーバーの中継）が要る
- Bad, because Void が長期のキャッシュを付けるのは自分がビルドしたファイルだけなので、画面の JS・CSS は、開くたびに変わっていないかを確かめに行く。`/assets/*` にまとめて付けると、無くなったファイルの応答まで長く残るので、付けない
- Bad, because 開発サーバーが 2 つになり、`/rpc` の中継先のポートを固定する（wrangler の既定と同じ 8787）
- Bad, because Void の SSR（`pages/`）を使いたくなったら、FE を Void のアプリに戻すことになる

### 確認方法 (Confirmation)

- `apps/web/package.json` の依存に `server` が無く、`tsconfig.app.json` の `paths` に `apps/server` を指すものが無いこと
- `vp run build` で `apps/web`・`apps/server` の順にビルドされ、画面のファイルが `apps/server/dist/client/` に入ること
- `vp run preview` で、画面と `/rpc` が 1 つのオリジンで動き、`/about` を直に開けること

## 各選択肢の評価 (Pros and Cons of the Options)

### アプリを分け、`apps/server` の Worker が画面も配る — 採用

- Good, because モノレポでよく見る分け方で、初めて読む人にも、どこに何があるかが分かる
- Good, because デプロイ・リソース・マイグレーションは、これまでどおり Void にまとめて任せられる
- Bad, because `apps/web` をビルドし忘れると、古いか空の画面を配ってしまう。ビルドの順番を設定で決めて防ぐ

### 1 つのアプリのまま、中を `src/client` と `src/server` に分ける

これまでの形。1 つのプロジェクトに FE と BE を書く、Void の標準の形にあたる。

- Good, because 開発サーバーもビルドも 1 つで、つなぐ設定が要らない
- Good, because Void の docs の例をそのまま使え、SSR も足しやすい
- Bad, because FE と BE が依存と型を共有し、FE で Workers の型が、BE で DOM の型が使えてしまう
- Bad, because FE と BE の境目を、検査のルールで守ることになる

### アプリを分け、別々にデプロイする

- Good, because FE と BE を別々にデプロイ・スケールできる
- Bad, because オリジンが分かれ、CORS の設定が要る
- Bad, because デプロイの設定と手順が 2 つになる。ライブラリ関連/ADR-01 で Void を選んだ理由に合わない

## 補足情報 (More Information)

- 別にビルドした画面を `publicDir` で渡すやり方は、Void の docs の Adding a backend to a static site（`guide/app-types.md`）にもある
- ソースでなくビルドの出力を渡すのは、Void の `sourceDir` がプロジェクトの中しか指せないため。`apps/web` に Void を置いて `apps/server` のソースを読ませる形にもできない
- 関係する ADR: ライブラリ関連/ADR-01（土台に Void を採用）、ADR-01（API は oRPC の契約から作る）、ADR-02（開発サーバーの画面はいつもモックの BE と話す）、ADR-21（import のエイリアスは tsconfig の paths で作り拡張子を書かない）
