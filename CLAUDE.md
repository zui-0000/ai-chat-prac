# ai-chat-prac

AI チャットを作りながら学ぶ、練習用のリポジトリ。pnpm のモノレポで、ツールチェーンは Vite+（`vp`）を使う。大きな決定の理由は `docs/adr/` にある。

| 場所                | 中身                                                                 |
| ------------------- | -------------------------------------------------------------------- |
| `apps/web`          | FE。Vite と React の SPA                                             |
| `apps/server`       | BE（Worker）。Void のアプリで、`apps/web` のビルドの出力も一緒に配る |
| `packages/contract` | FE と BE の間の API の契約（oRPC と valibot）                        |

import は、アプリの `src` を `~/`、契約を `@/contract`、契約の中を `#/` から、`.ts`・`.tsx`・`.js`・`.jsx` の拡張子と `/index` を付けずに書く。`#/` はフォルダを読めないので、中のファイルを直に読む。

## コマンド

どれもリポジトリのルートで実行する。

| コマンド              | すること                                              |
| --------------------- | ----------------------------------------------------- |
| `vp install`          | 依存を入れる                                          |
| `vp run dev`          | 開発サーバー（画面はローカル Mock Server と疎通する） |
| `vp check`            | フォーマット・lint・型チェック                        |
| `vp run typecheck`    | 各パッケージの型チェック                              |
| `vp run lint:deps`    | import の向きの検査                                   |
| `vp run lint:actions` | GitHub Actions のワークフローの検査（uv が要る）      |
| `vp run test`         | 単体テスト                                            |
| `vp run lint:css`     | CSS の lint（Stylelint）                              |
| `vp run storybook`    | Storybook（部品とトークンの見本）                     |
