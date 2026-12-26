import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { msw } from "msw/vite";
import { defineConfig } from "vite-plus";

export default defineConfig({
  // package.json のスクリプトはキャッシュされないので、キャッシュしたいものはここにタスクとして書く。
  // run の中は変数を使わず値をそのまま書く。値だけなら vp run は設定を実行せずに読む
  run: {
    tasks: {
      // 出力の dist は、apps/server がそのまま静的ファイルとして配る（apps/server/vite.config.ts の publicDir）
      build: "vp build",
      // tsrs はファイルの読み込みを Vite Task が追える。Go の tsc に戻すと追えず、型エラーを見逃すので cache: false にする
      typecheck: "tsrs --noEmit -p tsconfig.app.json && tsrs --noEmit -p tsconfig.test.json",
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
  build: {
    // 書き換える先のブラウザ（Baseline の Newly available）。CSS もこれに合わせる（cssTarget の既定）。
    // 既定のままだと light-dark() が OS の設定でしか切り替わらない形に書き換えられ、color-scheme が効かない。
    // Storybook は build のうち target だけを引き継ぐので、ここに書けば Storybook にも効く
    target: ["chrome123", "edge123", "firefox120", "safari17.5"],
  },
  server: {
    // 画面の /rpc は MSW が受けるので、ふだんはここまで来ない（src/mocks/README.md）。
    // MSW を通らない呼び出し（curl など）を、apps/server の開発サーバー（Void）に中継する
    proxy: { "/rpc": "http://localhost:8787" },
  },
  test: {
    include: ["src/**/__tests__/**/*.test.{ts,tsx}"],
    // モックの BE（MSW）を立ち上げる
    setupFiles: ["./src/__setup__/setup.ts"],
    // ブラウザで動くコードなので、DOM と localStorage を真似る
    environment: "jsdom",
    // describe・test・expect を import せずに使う。型は tsconfig.test.json で __tests__ にだけ足す
    globals: true,
    // テストごとに、vi.stubGlobal と vi.spyOn で差し替えたものを元に戻す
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
