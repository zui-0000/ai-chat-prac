---
status: accepted
date: 2026-12-27
scope: web
decision-makers: zui
consulted: Claude
informed:
---

# CSS Modules と MDX の型チェックに Content Mapper を採用

## 背景と課題 (Context and Problem Statement)

部品のスタイルは CSS Modules（ADR-03）、Storybook に置く部品の使い方の説明（Guide）は MDX で書いている。どちらも TypeScript のファイルではないので、次の間違いがどの検査でも止まらなかった。

- CSS に無いクラス名を部品で使う。CSS Modules の型は Vite が用意したもので、どの名前も `string` になる
- CSS のクラスの名前を変えて、部品を直し忘れる
- Guide が、無くなったストーリーや、部品に無い props の値を書く。Storybook のビルドは、無いストーリーに警告を出すだけで通る

TypeScript 7.1 に Content Mapper が入った。TypeScript でないファイルを、型チェックのときだけ TypeScript に置き換えて見せるパッケージを、tsconfig に書いて使う仕組みで、tsrs（ADR-02）も対応している。

## 決定要因 (Decision Drivers)

- 上の 3 つの間違いを、型エラーとして止められること
- 生成したファイルを、リポジトリに置いたり作り直したりしなくてよいこと
- 型チェックのキャッシュと組み合わせても、CSS や MDX だけの変更を見逃さないこと
- 今の CSS と MDX の書き方を変えずに済むこと

## 検討した選択肢 (Considered Options)

- `css-modules-content-mapper` と `@mdx-js/content-mapper`
- CSS Modules のほうを `@css-modules-kit/content-mapper` にする
- CSS から `.d.ts` を生成する道具を使う
- MDX のほうは、Storybook のビルドを警告でも落とす
- 型チェックに入れない（これまで）

## 決定 (Decision Outcome)

**選択: `css-modules-content-mapper` と `@mdx-js/content-mapper`**

決め手は、**ファイルを生成せずに、CSS と MDX の間違いが、`.ts` と同じ型エラーで止まる**こと。

- どちらも `apps/web` の開発用の依存に入れる。使うのは型チェックだけで、ビルドの結果は変わらない
- CSS Modules のほうは、公式の Content Mapper が無いので、個人が作っているものを使う。今後の動きを見て、公式のものが出たら移る
- MDX は `checkMdx` を有効にして、中の式と部品の props まで見る
- tsrs が読んだ CSS と MDX も Vite Task が追うので、CSS か MDX だけを変えても、キャッシュを使わずに型チェックし直す。コミットのときの型チェックも、`.css`・`.mdx` の変更で動かす
- Guide の MDX に書く Storybook の `<Meta>` は `name` を受け取るが、型に無い。そのままでは Guide が型エラーになるので、Storybook の型が直るまで、型宣言（`apps/web/.storybook/metaName.d.ts`）を 1 つ置いて補う

### 結果 (Consequences)

- Good, because CSS のクラスの名前を変えると、直し忘れた部品が型エラーになる
- Good, because 部品の props やストーリーの名前を変えると、直し忘れた Guide が型エラーになる
- Bad, because 型チェックが、この 2 つのパッケージのコードを動かすようになる。型チェックのコマンド（`tsrs`）は、`--runExternalCode` を付けたときだけこれを許す
- Bad, because `css-modules-content-mapper` は個人が作っているので、更新が止まることがある。使うのは型チェックだけなので、止まってもビルドに影響せずに外せる
- Bad, because `@mdx-js/content-mapper` は 0.x なので、上げると動きが変わることがある
- Bad, because 補った型宣言は Guide の外にも効き、ふつうのストーリーの meta に `name` を書いても型エラーにならない

### 確認方法 (Confirmation)

次のどれでも、`vp run typecheck` が 0 以外で終わること。

- 部品で、CSS に無いクラス名を使う
- 一度通したあとに、CSS のクラスの名前だけを変える（キャッシュに残った前の結果で、通ってしまわないこと）
- Guide に、無いストーリーか、部品に無い props の値を書く

## 各選択肢の評価 (Pros and Cons of the Options)

### `css-modules-content-mapper` と `@mdx-js/content-mapper` — 採用

- Good, because どちらも TypeScript の公式の発表で紹介され、後者は MDX の公式が出している
- Neutral, because 前者は CSS Modules の公式のものではないが、作者の 1 人は `@mdx-js/content-mapper` も作っている
- Neutral, because MDX の Content Mapper は、npm で探してもこれしか見つからず、ほかと比べていない
- Good, because 今の CSS と MDX に、直すところが無かった
- Neutral, because CSS そのものの正しさは見ない。CSS の書き方は、これまでどおり Stylelint で見る

### CSS Modules のほうを `@css-modules-kit/content-mapper` にする

- Good, because CSS の中で、無い `@keyframes` の名前を書いた間違いも見つける
- Good, because エディタで、クラスの名前を CSS と部品でまとめて変えられる
- Bad, because これも個人が作っていて、さらに試験版で、どの版でも壊れる変更が入りうると README に書いてある。CSS Modules には、版が 1.0 を超えたものがほかにある。エディタでも使うようにするとき（設計関連/ADR-22）に、もう一度比べる

### CSS から `.d.ts` を生成する道具を使う

- Good, because TypeScript の版を選ばず、型チェックで外のコードを動かさずに済む
- Bad, because CSS を変えるたびに作り直す手順が要り、忘れると古い型のまま通る
- Bad, because MDX には使えない

### MDX のほうは、Storybook のビルドを警告でも落とす

- Good, because 依存が増えない
- Bad, because `storybook build` に警告で落とすオプションが無く、Vite の警告をエラーに変える処理を自分で書くことになる
- Bad, because 無いストーリーには警告が出るが、部品に無い props の値には警告も出ない

### 型チェックに入れない

- Good, because 依存も設定も増えない
- Bad, because クラス名の間違いは画面の崩れとして、Guide の間違いは Storybook を開いて、初めて気づく

## 補足情報 (More Information)

- 確かめた版: tsrs 7.1.0、`css-modules-content-mapper` 1.0.1、`@mdx-js/content-mapper` 0.2.0、`@css-modules-kit/content-mapper` 0.3.0、Storybook 11.1.0（2026-12-27）
- [TypeScript 7.1 の発表](https://devblogs.microsoft.com/typescript/announcing-typescript-7-1/)（「Content Mappers」の節）
- 関係する ADR: ADR-02（型チェックに tsrs を採用）、ADR-03（部品に Base UI と CSS Modules を採用）、設計関連/ADR-22（Content Mapper は型チェック専用の tsconfig に書く）
