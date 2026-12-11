# ai-chat-prac

AI チャットの画面を作る学習用リポジトリ。

## 構成

TODO: 構成の図を貼る（最終的に生成した図に置き換える）

## セットアップ（初回のみ）

Node.js と pnpm は `vp` が用意する。

- 必要なのは Git と `vp` だけ
- GitHub Actions のワークフローを検査する（`vp run lint:actions`）ときだけ、[uv](https://docs.astral.sh/uv/) も要る

```zsh
curl -fsSL https://vite.plus | bash               # vp を入れる。終わったら新しいターミナルを開く
vp env install                                    # ルートの package.json（devEngines）に書いた版の Node.js と pnpm を入れる
vp install                                        # 依存を入れる。Git フックも有効になる
vp hooks status                                   # 「Hooks dir: .vite-hooks」と出れば OK
curl -LsSf https://astral.sh/uv/install.sh | sh   # uv を入れる。vp run lint:actions を回すときだけ要る
```

### VS Code を使うとき

1. 拡張機能の画面で `@recommended` と検索し、おすすめの拡張機能を入れる。TypeScript 7 をエディタで使うには、TypeScript Native Preview（`typescriptteam.native-preview`）が要る
2. `.ts` のファイルを開き、コマンドパレットの「Select TypeScript Version...」で「Use Workspace Version」を選ぶ。エディタがリポジトリの版の TypeScript を使うようになる。ワークスペースごとに最初の 1 回だけ要る

### Claude Code のスキル（オーナーのみ）

別の非公開のリポジトリで管理している Claude Code のスキルを使う。

## よく使うコマンド

コマンドはすべてリポジトリのルートで実行する。パッケージのフォルダで実行すると、そのパッケージしか検査しない。

| やりたいこと                     | コマンド                              | 補足                                                                                                                    |
| -------------------------------- | ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| 開発サーバーを起動する           | `vp run dev`                          | 画面はローカル Mock Server（MSW）と疎通する                                                                             |
| 本番用にビルドする               | `vp run build`                        | 出力先は `apps/web/dist/`（`client/` と `ssr/`）                                                                        |
| ビルドしたものを確かめる         | `vp run preview`                      | <http://localhost:4173/>。画面は本物の BE と疎通する。先に `vp run build` する                                          |
| lint + フォーマット + 型チェック | `vp check`                            | 確認だけ。`vp check --fix` で自動修正                                                                                   |
| 各パッケージの型チェック         | `vp run typecheck`                    | 各パッケージの `tsrs --noEmit`（TypeScript の Rust 版）                                                                 |
| 単体テストを実行する             | `vp run test`                         | `client`（jsdom）と `server`（Node）の両方。ルートの `vp test` は使わない                                               |
| client だけテストする            | `vp run test:client`                  | `apps/web/src/client` の `__tests__/`                                                                                   |
| server だけテストする            | `vp run test:server`                  | `apps/web/src/server` の `__tests__/`                                                                                   |
| import の向きを検査する          | `vp run lint:deps`                    | FE・BE・Mock・フォルダの間で、読んではいけないものを読んでいないか（dependency-cruiser）                                |
| CSS を検査する                   | `vp run lint:css`                     | 色の値や、定義の無い CSS 変数を書いていないか（Stylelint）                                                              |
| ワークフローを検査する           | `vp run lint:actions`                 | GitHub Actions の危ない書き方（zizmor）。uv が要る                                                                      |
| Storybook を起動する             | `vp run storybook`                    | <http://localhost:6006/>。部品とトークンの見本                                                                          |
| Storybook をビルドする           | `vp run build-storybook`              | 出力先は `apps/web/storybook-static/`                                                                                   |
| 依存を足す                       | `vp add <名前> --filter <パッケージ>` | `<パッケージ>` は `web` か `@ai-chat/contract`。版は catalog に固定で入る。足したら `vp install` で lockfile をそろえる |
| DB のマイグレーションを作る      | `vp run db:generate`                  | `apps/web/src/server/db/schema.ts` から作る                                                                             |
| タスクのキャッシュを消す         | `vp cache clean`                      | 検査・テスト・ビルドは、変わっていなければ前の結果を出す                                                                |
