import { defineConfig } from "void/config";

export default defineConfig({
  sourceDir: "src",
  inference: {
    // void deploy が走らせるビルド。既定の vite build だけだと apps/web をビルドせず、古いか空の画面を上げてしまう。
    // キャッシュを使うタスクには環境変数が届かず、Void がデプロイ用の設定を書き出さないので、--no-cache で走らせる
    build: "vp run --no-cache build",
  },
  routing: {
    typedRoutes: true,
  },
  cloudflare: {
    // 書かないと Worker の名前が package.json の name（server）になり、アカウントの中で何の Worker か分からない
    name: "ai-chat-prac",
  },
  worker: {
    // Workers の実行時の挙動をこの日付の時点に固定する。上げると、それ以降の挙動の変更が入る
    compatibility_date: "2026-02-24",
  },
});
