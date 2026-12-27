import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { msw } from "msw/vite";
import { defineConfig } from "vite-plus";

export default defineConfig({
  // package.json のスクリプトはキャッシュされないので、キャッシュしたいものはここにタスクとして書く
  run: {
    tasks: {
      build: "vp build",
      // tsrs は読んだファイルを Vite Task が追えるので、キャッシュしてよい。Go の tsc に戻すときは、追えずに型エラーを見逃すので cache: false を足す。
      // --runExternalCode は、tsconfig.typecheck.json の contentMappers に書いたパッケージを動かす許可。tsconfig には書けない
      typecheck:
        "tsrs --noEmit --runExternalCode -p tsconfig.typecheck.json && tsrs --noEmit -p tsconfig.test.json",
      "lint:deps": "depcruise src --config .dependency-cruiser.jsonc --output-type err-long",
      // 部品の CSS に、色の値・色の材料・定義の無い CSS 変数・配色ごとの書き分けを書いていないか（stylelint.config.js）
      "lint:css": 'stylelint "src/**/*.css"',
      // ストーリーとトークンのページが壊れていないか。開発サーバーの storybook は package.json のスクリプト（キャッシュしない）
      "build-storybook": "storybook build --quiet",
      test: "vp test",
      // CI だけで使う。カバレッジのファイルもキャッシュの出力に入るので、テストが飛んだときも前のものが戻る
      "test:coverage": "vp test --coverage.enabled",
    },
  },
  plugins: [
    // react() より前に置く必要がある
    tanstackRouter({
      target: "react",
      autoCodeSplitting: true,
      routesDirectory: "./src/routes",
      generatedRouteTree: "./src/routeTree.gen.ts",
      // __tests__ をルートとして読まない（Route を export していないという警告が出る）
      routeFileIgnorePattern: "__tests__",
    }),
    react({ compiler: true }),
    // 開発サーバーで MSW の Service Worker を配り、virtual:msw を使えるようにする
    msw(),
  ],
  resolve: {
    tsconfigPaths: true,
  },
  build: {
    // 書き換える先のブラウザ（Baseline の Newly available）。CSS もこれに合わせる（cssTarget の既定）。
    // 既定のままだと light-dark() が OS の設定でしか切り替わらない形に書き換えられ、color-scheme が効かない。
    // Storybook は build のうち target だけを引き継ぐので、ここに書けば Storybook にも効く
    target: ["chrome123", "edge123", "firefox120", "safari17.5"],
  },
  server: {
    // MSW が受けなかった /rpc だけがここに来る。中継しないと、Vite が index.html を 200 で返す。
    // 文字列で書くと Host が書き換わり、BE が Origin と比べて、ほかのサイトからの書き込みとして弾くことがある
    proxy: { "/rpc": { target: "http://localhost:8787", changeOrigin: false } },
  },
  test: {
    include: ["src/**/__tests__/**/*.test.{ts,tsx}"],
    setupFiles: ["./src/__setup__/setup.ts"],
    environment: "jsdom",
    globals: true,
    unstubGlobals: true,
    restoreMocks: true,
    coverage: {
      provider: "v8",
      // CI でレポートを作る Action が読む形
      reporter: ["json-summary", "json"],
      include: ["src/**/*.{ts,tsx}"],
      exclude: [
        "**/__tests__/**",
        "**/*.stories.tsx",
        "**/*.gen.ts",
        "src/__setup__/**",
        "src/mocks/**",
        // 単体テストを書かないと決めているもの（部品・入口・Storybook のトークンのページだけで使う部品）。ルートは遷移のテストを書くので外さない
        "src/components/**/*.tsx",
        "src/App.tsx",
        "src/main.tsx",
        "src/styles/stories/blocks/**",
      ],
    },
  },
});
