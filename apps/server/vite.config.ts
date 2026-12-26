import { defineConfig } from "vite-plus";
import { voidPlugin } from "void";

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
        dependsOn: ["web#build"],
        cache: {
          input: [{ auto: true }, "!.void/v3/**"],
          output: [{ auto: true }, "!.void/v3/**"],
        },
      },
      // tsrs は読んだファイルを Vite Task が追えるので、キャッシュしてよい。Go の tsc に戻すときは、追えずに型エラーを見逃すので cache: false を足す
      typecheck: "tsrs --noEmit -p tsconfig.app.json && tsrs --noEmit -p tsconfig.test.json",
      "lint:deps": "depcruise src --config .dependency-cruiser.jsonc --output-type err-long",
      test: {
        command: "vp test",
        cache: {
          input: [{ auto: true }, "!.void/v3/**"],
          output: [{ auto: true }, "!.void/v3/**"],
        },
      },
      "test:coverage": {
        command: "vp test --coverage.enabled",
        cache: {
          input: [{ auto: true }, "!.void/v3/**"],
          output: [{ auto: true }, "!.void/v3/**"],
        },
      },
    },
  },
  plugins: [voidPlugin()],
  resolve: {
    tsconfigPaths: true,
  },
  // 画面も同じ Worker で配る。Void の sourceDir はプロジェクトの外を指せないので、apps/web のビルドの出力を渡す
  publicDir: "../web/dist",
  server: {
    // Vite は既定で、埋まっていると次のポートに逃げる。逃げると apps/web の /rpc の中継先とずれる
    port: 8787,
    strictPort: true,
  },
  test: {
    include: ["src/**/__tests__/**/*.test.ts"],
    // Worker で動くコードなので、DOM を持たない環境で動かす
    environment: "node",
    globals: true,
    unstubGlobals: true,
    restoreMocks: true,
    coverage: {
      provider: "v8",
      // CI でレポートを作る Action が読む形
      reporter: ["json-summary", "json"],
      include: ["src/**/*.ts"],
      exclude: ["**/__tests__/**"],
    },
  },
});
