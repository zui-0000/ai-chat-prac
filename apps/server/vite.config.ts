import { defineConfig } from "vite-plus";
import { voidPlugin } from "void";

export default defineConfig({
  // package.json のスクリプトはキャッシュされないので、キャッシュしたいものはここにタスクとして書く。
  // run の中は変数を使わず値をそのまま書く。値だけなら vp run は設定を実行せずに読むが、変数があると設定を実行し、
  // Void の plugin がルートを自分のアプリとみなして、ルートに .void を作る
  run: {
    tasks: {
      // 画面（apps/web）を先にビルドし、その出力を publicDir として Worker の静的ファイルに入れる。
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
      // tsrs はファイルの読み込みを Vite Task が追える。Go の tsc に戻すと追えず、型エラーを見逃すので cache: false にする
      typecheck: "tsrs --noEmit -p tsconfig.app.json && tsrs --noEmit -p tsconfig.test.json",
      "lint:deps": "depcruise src --config .dependency-cruiser.jsonc --output-type err-long",
      test: {
        command: "vp test",
        cache: {
          input: [{ auto: true }, "!.void/v3/**"],
          output: [{ auto: true }, "!.void/v3/**"],
        },
      },
      // CI だけで使う。カバレッジのファイルもキャッシュの出力に入るので、テストが飛んだときも前のものが戻る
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
  // apps/web のビルドの出力を、そのまま静的ファイルとして配る。Worker は 1 つで、画面と /rpc は同じオリジンになる
  publicDir: "../web/dist",
  server: {
    // apps/web の開発サーバーが /rpc をここへ中継する（apps/web/vite.config.ts の server.proxy）。
    // 埋まっていたら別のポートに逃げずに止める。逃げると中継先とずれて、/rpc が届かなくなる
    port: 8787,
    strictPort: true,
  },
  test: {
    include: ["src/**/__tests__/**/*.test.ts"],
    // describe・test・expect を import せずに使う。型は tsconfig.test.json で __tests__ にだけ足す
    globals: true,
    // テストごとに、vi.stubGlobal と vi.spyOn で差し替えたものを元に戻す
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
