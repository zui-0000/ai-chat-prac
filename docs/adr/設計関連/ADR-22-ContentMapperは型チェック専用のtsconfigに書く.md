---
status: accepted
date: 2026-12-27
scope: web
decision-makers: zui
consulted: Claude
informed:
---

# Content Mapper は型チェック専用の tsconfig に書く

## 背景と課題 (Context and Problem Statement)

CSS Modules と MDX を、Content Mapper で型チェックに入れる（ライブラリ関連/ADR-11）。Content Mapper は、使うパッケージを tsconfig の `contentMappers` に書き、外のコードを動かす許可を別に渡して使う。許可は tsconfig には書けず、型チェックのコマンド（`tsrs`）にはフラグの `--runExternalCode` で、`vp check` の型を使う lint には環境変数の `TSRS_LINT_RUN_EXTERNAL_CODE` で渡す。

`apps/web/tsconfig.app.json` を読むのは、型チェックのタスクだけではない。`vp check` の型を使う lint と、エディタの oxc の拡張機能も同じファイルを読み、`contentMappers` があるのに許可が無いと、エラーで止まる。

## 決定要因 (Decision Drivers)

- `vp check` が、これまでどおり、環境変数などの準備なしで通ること
- エディタの lint が止まらないこと
- 型チェックの対象と厳しさを、2 か所に書かずに済むこと

## 検討した選択肢 (Considered Options)

- 型チェック専用の `tsconfig.typecheck.json` に書く
- `tsconfig.app.json` に書き、`vp check` には環境変数で許可を渡す

## 決定 (Decision Outcome)

**選択: 型チェック専用の `tsconfig.typecheck.json` に書く**

決め手は、**`vp check` とエディタの lint を今のまま動かせる**こと。

- `tsconfig.typecheck.json` は `tsconfig.app.json` を `extends` で引き継ぎ、Content Mapper に要るものだけを足す
- `vp run typecheck` は、`tsconfig.app.json` の代わりにこのファイルを、許可（`--runExternalCode`）を付けて読む
- テストを見る `tsconfig.test.json` には、Content Mapper も許可も付けない。今のテストは CSS も MDX も直に読まない
  - テストが部品を通して読む CSS は、ここではどのクラス名も `string` になる。部品のクラス名は `tsconfig.typecheck.json` のほうで見るので、間違いは見逃さない
  - テストが CSS か MDX を直に読むようになったら、こちらにも Content Mapper と許可を付ける。付けないと、テストに無いクラス名を書いても通る
- エディタが読む `tsconfig.json` の `references` には足さない。`tsconfig.app.json` より前に並べると、`vp check` の lint が許可の無いエラーで止まる。あとに並べると、部品は先の `tsconfig.app.json` で見られ、クラス名の間違いは出ない
- oxc が、許可を設定ファイルやエディタから渡せるようになったら、`tsconfig.app.json` に移してこのファイルを消す。そのとき、CSS Modules の Content Mapper をもう一度比べる（ライブラリ関連/ADR-11）

### 結果 (Consequences)

- Good, because 外のコードを動かす許可を渡すのが、型チェックのタスク 1 か所で済む
- Good, because 対象のファイルと型チェックの厳しさは、`tsconfig.app.json` を直せば両方に効く
- Bad, because エディタでは、クラス名の補完も CSS への移動も使えず、間違いも出ない。`vp run typecheck` か、コミットのときの検査で気づく
- Bad, because `vp check` だけでは、CSS と MDX の間違いは見つからない

### 確認方法 (Confirmation)

- `vp check` が、環境変数を付けずに通ること
- CSS か MDX だけを変えたコミットでも、型チェックが動くこと

## 各選択肢の評価 (Pros and Cons of the Options)

### 型チェック専用の `tsconfig.typecheck.json` に書く — 採用

- Good, because `tsconfig.app.json` を読むほかの道具に影響しない
- Bad, because アプリの tsconfig が 1 つ増え、どれが何に使われるかを知っておく必要がある

### `tsconfig.app.json` に書き、`vp check` には環境変数で許可を渡す

- Good, because tsconfig が増えず、エディタの TypeScript でも補完と移動が使える
- Bad, because `vp check` の許可は環境変数でしか渡せず、`vite.config.ts` には書けない。手元・コミットのときの検査・CI のそれぞれで、付け忘れると止まる
- Bad, because エディタの oxc の拡張機能には、許可を渡す設定が無く、lint が動かなくなる

## 補足情報 (More Information)

- 関係する ADR: ライブラリ関連/ADR-02（型チェックに tsrs を採用）、ライブラリ関連/ADR-11（CSS Modules と MDX の型チェックに Content Mapper を採用）
- エディタの oxc が止まる件: [oxc-vscode の issue 450](https://github.com/oxc-project/oxc-vscode/issues/450)
