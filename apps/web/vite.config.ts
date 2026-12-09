import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { msw } from "msw/vite";
import { defineConfig } from "vite-plus";
import { voidPlugin } from "void";

// 単体テストの共通の設定
const unitTest = {
  // describe・test・expect を import せずに使う。型は tsconfig.test.json で __tests__ にだけ足す
  globals: true,
  // テストごとに、vi.stubGlobal と vi.spyOn で差し替えたものを元に戻す
  unstubGlobals: true,
  restoreMocks: true,
};

export default defineConfig({
  // package.json のスクリプトはキャッシュされないので、キャッシュしたいものはここにタスクとして書く。
  // run の中は変数を使わず値をそのまま書く。値だけなら vp run は設定を実行せずに読むが、変数があると設定を実行し、
  // Void の plugin がルートを自分のアプリとみなして、ルートに .void を作る
  run: {
    tasks: {
      // .void/v3 は Void の plugin が読み書きするローカルの実行状態（miniflare の DB など）。
      // 動かすたびに書き換わるので、入力に入れると毎回キャッシュが外れる。出力として戻しもしない
      build: {
        command: "vp build",
        cache: {
          input: [{ auto: true }, "!.void/v3/**"],
          output: [{ auto: true }, "!.void/v3/**"],
        },
      },
      // tsrs はファイルの読み込みを Vite Task が追える。Go の tsc に戻すと追えず、型エラーを見逃すので cache: false にする
      typecheck: "tsrs --noEmit -p tsconfig.app.json && tsrs --noEmit -p tsconfig.test.json",
      "lint:deps": "depcruise src --config .dependency-cruiser.jsonc --output-type err-long",
      // 部品の CSS に、色の値・色の材料・定義の無い CSS 変数・配色ごとの書き分けを書いていないか（stylelint.config.js）
      "lint:css": 'stylelint "src/**/*.css"',
      // ストーリーとトークンのページが壊れていないか。開発サーバーの storybook は package.json のスクリプト（キャッシュしない）
      "build-storybook": {
        command: "storybook build --quiet",
        cache: {
          input: [{ auto: true }, "!.void/v3/**"],
          output: [{ auto: true }, "!.void/v3/**"],
        },
      },
      test: {
        command: "vp test",
        cache: {
          input: [{ auto: true }, "!.void/v3/**"],
          output: [{ auto: true }, "!.void/v3/**"],
        },
      },
      "test:client": {
        command: "vp test --project client",
        cache: {
          input: [{ auto: true }, "!.void/v3/**"],
          output: [{ auto: true }, "!.void/v3/**"],
        },
      },
      "test:server": {
        command: "vp test --project server",
        cache: {
          input: [{ auto: true }, "!.void/v3/**"],
          output: [{ auto: true }, "!.void/v3/**"],
        },
      },
      // CI だけで使う。カバレッジのファイルもキャッシュの出力に入るので、テストが飛んだときも前のものが戻る
      "test:client:coverage": {
        command:
          'vp test --project client --coverage.enabled --coverage.include="src/client/**/*.{ts,tsx}" --coverage.reportsDirectory=coverage/client',
        cache: {
          input: [{ auto: true }, "!.void/v3/**"],
          output: [{ auto: true }, "!.void/v3/**"],
        },
      },
      "test:server:coverage": {
        command:
          'vp test --project server --coverage.enabled --coverage.include="src/server/**/*.ts" --coverage.reportsDirectory=coverage/server',
        cache: {
          input: [{ auto: true }, "!.void/v3/**"],
          output: [{ auto: true }, "!.void/v3/**"],
        },
      },
    },
  },
  plugins: [
    // react() より前に置く必要がある
    tanstackRouter({
      target: "react",
      autoCodeSplitting: true,
      routesDirectory: "./src/client/routes",
      generatedRouteTree: "./src/client/routeTree.gen.ts",
      // __tests__ をルートとして読まない（Route を export していないという警告が出る）
      routeFileIgnorePattern: "__tests__",
    }),
    react({ compiler: true }),
    voidPlugin(),
    // 開発サーバーで MSW の Service Worker を配り、virtual:msw を使えるようにする
    msw(),
  ],
  build: {
    // 書き換える先のブラウザ（Baseline の Newly available）。CSS もこれに合わせる（cssTarget の既定）。
    // 既定のままだと light-dark() が OS の設定でしか切り替わらない形に書き換えられ、color-scheme が効かない。
    // Storybook は build のうち target だけを引き継ぐので、ここに書けば Storybook にも効く
    target: ["chrome123", "edge123", "firefox120", "safari17.5"],
  },
  test: {
    // Vitest は coverage を projects ごとに持てないので、有効にするかと範囲・出し先は test:client:coverage・test:server:coverage のタスクの引数で分ける
    coverage: {
      provider: "v8",
      // CI でレポートを作る Action が読む形
      reporter: ["json-summary", "json"],
      exclude: [
        "**/__tests__/**",
        "**/*.stories.tsx",
        "**/*.gen.ts",
        "src/client/__setup__/**",
        "src/client/mocks/**",
        // 単体テストを書かないと決めているもの（部品・入口・Storybook のトークンのページだけで使う部品）。ルートは遷移のテストを書くので外さない
        "src/client/components/**/*.tsx",
        "src/client/App.tsx",
        "src/client/main.tsx",
        "src/client/styles/stories/blocks/**",
      ],
    },
    // extends: true で plugins を引き継ぐ。@schema・void/db などの解決に Void の plugin が要る
    projects: [
      {
        extends: true,
        test: {
          ...unitTest,
          name: "client",
          include: ["src/client/**/__tests__/**/*.test.{ts,tsx}"],
          // モックの BE（MSW）を立ち上げる
          setupFiles: ["./src/client/__setup__/setup.ts"],
          // ブラウザで動くコードなので、DOM と localStorage を真似る
          environment: "jsdom",
        },
      },
      {
        extends: true,
        test: {
          ...unitTest,
          name: "server",
          include: ["src/server/**/__tests__/**/*.test.ts"],
          // Worker で動くコードなので、DOM を持たない環境で動かす
          environment: "node",
        },
      },
    ],
  },
});
