# ai-chat-prac

AI チャットの画面を作る学習用リポジトリ。

## 構成

TODO: 構成の図を貼る（最終的に生成した図に置き換える）

| 場所                | 中身                                                                 |
| ------------------- | -------------------------------------------------------------------- |
| `apps/web`          | FE。Vite と React の SPA                                             |
| `apps/server`       | BE（Worker）。Void のアプリで、`apps/web` のビルドの出力も一緒に配る |
| `packages/contract` | FE と BE の間の API の契約（oRPC と valibot）                        |

## セットアップ（初回のみ）

- Node.js と pnpm は `vp` が用意する
- GitHub Actions のワークフローを検査する（`vp run lint:actions`）ときだけ、[uv](https://docs.astral.sh/uv/) も要る

```zsh
curl -fsSL https://vite.plus | bash   # vp を入れる。終わったら新しいターミナルを開く
vp env install                        # ルートの package.json（devEngines）に書いた版の Node.js と pnpm を入れる
vp install                            # 依存を入れる。Git フックも有効になる
vp hooks status                       # 「Hooks dir: .vite-hooks」と出れば OK
brew install uv                       # uv を入れる。vp run lint:actions を回すときだけ要る
```

### VS Code を使うとき

1. 拡張機能の画面で `@recommended` と検索し、おすすめの拡張機能を入れる。TypeScript 7 をエディタで使うには、TypeScript Native Preview（`typescriptteam.native-preview`）が要る
2. `.ts` のファイルを開き、コマンドパレットの「Select TypeScript Version...」で「Use Workspace Version」を選ぶ。エディタがリポジトリの版の TypeScript を使うようになる。ワークスペースごとに最初の 1 回だけ要る

### Claude Code のスキル（オーナーのみ）

別の非公開のリポジトリで管理している Claude Code のスキルを使う。

## よく使うコマンド

コマンドはすべてリポジトリのルートで実行する。パッケージのフォルダで実行すると、そのパッケージしか検査しない。

| やりたいこと                     | コマンド                              | 補足                                                                                                                                                                                             |
| -------------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 開発サーバーを起動する           | `vp run dev`                          | FE（`apps/web`、<http://localhost:5173/>）と BE（`apps/server`、ポートは 8787）が立ち上がる。画面は FE で開き、ローカル Mock Server（MSW）と疎通する。BE は curl などで API を直に呼ぶときに使う |
| 本番用にビルドする               | `vp run build`                        | FE、BE の順にビルドする。配るものは `apps/server/dist/` にそろう                                                                                                                                 |
| ビルドしたものを確かめる         | `vp run preview`                      | <http://localhost:4173/>。画面は本物の BE と疎通する。先に `vp run build` する                                                                                                                   |
| lint + フォーマット + 型チェック | `vp check`                            | 確認だけ。`vp check --fix` で自動修正                                                                                                                                                            |
| 各パッケージの型チェック         | `vp run typecheck`                    | 各パッケージの `tsrs --noEmit`（TypeScript の Rust 版）。`apps/web` は CSS Modules のクラス名と MDX も見る                                                                                       |
| 単体テストを実行する             | `vp run test`                         | `web`（jsdom）と `server`（Node）の両方。ルートの `vp test` は使わない                                                                                                                           |
| web だけテストする               | `vp run test:web`                     | `apps/web/src` の `__tests__/`                                                                                                                                                                   |
| server だけテストする            | `vp run test:server`                  | `apps/server/src` の `__tests__/`                                                                                                                                                                |
| Git フックをテストする           | `vp run test:hooks`                   | `.vite-hooks/` の `__tests__/`                                                                                                                                                                   |
| import の向きを検査する          | `vp run lint:deps`                    | Mock・部品・フォルダの間で、読んではいけないものを読んでいないか（dependency-cruiser）                                                                                                           |
| CSS を検査する                   | `vp run lint:css`                     | 色の値や、定義の無い CSS 変数を書いていないか（Stylelint）                                                                                                                                       |
| ワークフローを検査する           | `vp run lint:actions`                 | GitHub Actions の危ない書き方（zizmor）。uv が要る                                                                                                                                               |
| Storybook を起動する             | `vp run storybook`                    | <http://localhost:6006/>。部品とトークンの見本                                                                                                                                                   |
| Storybook をビルドする           | `vp run build-storybook`              | 出力先は `apps/web/storybook-static/`                                                                                                                                                            |
| 依存を足す                       | `vp add <名前> --filter <パッケージ>` | `<パッケージ>` は `web`・`server`・`@ai-chat/contract` のどれか。版は catalog に固定で入る。足したら `vp install` で lockfile をそろえる                                                         |
| DB のマイグレーションを作る      | `vp run db:generate`                  | `apps/server/src/db/schema.ts` から作る                                                                                                                                                          |
| タスクのキャッシュを消す         | `vp cache clean`                      | 検査・テスト・ビルドは、変わっていなければ前の結果を出す                                                                                                                                         |
