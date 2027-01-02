import { defineConfig } from "vite-plus";

const noDeepRelativeImport = {
  regex: "^\\.\\./\\.\\.(/|$)",
  message:
    "2 つ以上上のフォルダへの相対パスは使わず、apps では ~/、packages の中では #/ から書いてください（例: ~/api/orpc、#/shared/model/UuidV7）",
};

const noScriptExtensionOrIndex = {
  regex: "^(~|#|\\.{1,2})/(.*\\.[cm]?[jt]sx?|(.*/)?index)$",
  message:
    ".ts・.tsx・.js・.jsx の拡張子と /index を書かないでください（例: ~/api/orpc、~/components/ui/Button。同じフォルダの index は . だけ）。#/ はフォルダを読めないので、中のファイルを直に読んでください（例: #/shared/errors/NotFoundError）",
};

const noWorkspacePackageName = {
  group: ["@ai-chat/*"],
  message: "packages/ のパッケージは @/ から読んでください（例: @/contract）",
};

// *******************************************************************************************
// ワークスペース全体の lint・整形・コミット時の検査設定（アプリのビルド設定は apps/*/vite.config.ts）
// *******************************************************************************************
export default defineConfig({
  // 上から順に 1 つずつ実行する（.vite-hooks/pre-commit の --no-concurrent）。
  // 同時に実行すると、vp check --fix が書き換えている途中のファイルを、下の検査が読んでしまう
  staged: {
    "*": "vp check --fix",
    // 関数にすると、ステージしたファイル名を引数に付けずに実行する
    "apps/**/*.{ts,tsx}": () => "vp run lint:deps",
    "apps/web/**/*.css": () => "vp run web#lint:css",
    // ステージしたファイルだけでなく全体を型チェックする。contract の変更で実装が合わなくなったときも止める。
    // apps/web は CSS Modules のクラス名と MDX も型チェックするので、.css・.mdx だけの変更でも回す
    "{apps,packages}/**/*.{ts,tsx,css,mdx}": () => "vp run typecheck",
  },
  fmt: {
    sortImports: true,
    // Markdown 内のコード例は、書いた形のまま残す
    embeddedLanguageFormatting: "off",
    ignorePatterns: ["**/routeTree.gen.ts", "**/db/migrations/**"],
    overrides: [
      {
        // VS Code が JSONC の末尾カンマに警告を出すため
        files: ["**/*.jsonc"],
        options: { trailingComma: "none" },
      },
    ],
  },
  lint: {
    ignorePatterns: ["**/routeTree.gen.ts"],
    plugins: ["react", "typescript", "oxc", "unicorn", "vitest"],
    rules: {
      "react/rules-of-hooks": "error",
      "react/only-export-components": ["warn", { allowConstantExport: true }],
      "react/jsx-handler-names": ["error", { checkLocalVariables: true }],
      // React Compiler 系。違反があると Compiler がそのコンポーネントの最適化をスキップする
      "react/error-boundaries": "error",
      "react/globals": "error",
      "react/immutability": "error",
      "react/incompatible-library": "error",
      "react/preserve-manual-memoization": "error",
      "react/purity": "error",
      "react/refs": "error",
      "react/set-state-in-effect": "error",
      "react/set-state-in-render": "error",
      "react/static-components": "error",
      "react/unsupported-syntax": "error",
      "react/use-memo": "error",
      // 型の情報で非推奨を見分けるので、下の options の typeAware が要る
      "typescript/no-deprecated": "error",
      "vite-plus/prefer-vite-plus-imports": "error",
      "vitest/prefer-strict-equal": "error",
      "vitest/prefer-to-be": "error",
      "func-style": ["error", "expression"],
      eqeqeq: ["error", "always"],
      "prefer-const": "error",
      "no-param-reassign": ["error", { props: true }],
      "typescript/consistent-type-assertions": ["error", { assertionStyle: "never" }],
      // パスカルケースは、部品や型など、その形の名前を export するファイルに使う（合っているかは検査しない）。
      // 先頭の - は、routes/ の中で、経路にしないファイルに付ける印なので通す
      "unicorn/filename-case": [
        "error",
        { cases: { camelCase: true, pascalCase: true }, ignore: ["^-[a-zA-Z0-9]+\\.tsx?$"] },
      ],
      "local/no-export-rename": "error",
    },
    overrides: [
      {
        files: ["packages/contract/src/**"],
        rules: {
          // index.ts は名前で export する。export * だと、何を外に出しているかが読めない
          "oxc/no-barrel-file": ["error", { threshold: 0 }],
          "no-restricted-imports": [
            "error",
            { patterns: [noDeepRelativeImport, noScriptExtensionOrIndex] },
          ],
        },
      },
      {
        // apps/web/src の中は、下の no-restricted-imports がまるごと置き換える
        files: ["apps/**"],
        rules: {
          "no-restricted-imports": [
            "error",
            { patterns: [noDeepRelativeImport, noScriptExtensionOrIndex, noWorkspacePackageName] },
          ],
        },
      },
      {
        files: ["apps/*/src/**"],
        rules: {
          // export * でまとめ直すと、1 つ読むだけで全部を読み込み、開発サーバーも遅くなる
          "oxc/no-barrel-file": ["error", { threshold: 0 }],
        },
      },
      {
        files: ["apps/web/src/**"],
        rules: {
          "no-restricted-imports": [
            "error",
            {
              paths: [
                {
                  // React Compiler がメモ化する
                  name: "react",
                  importNames: ["useMemo", "useCallback", "memo"],
                  message:
                    "React Compiler がメモ化するので使わないでください。値を作る計算は utils/ の関数にします",
                },
                {
                  // useSyncExternalStore で読むので、startTransition の中で書き換えても前の画面を残せない
                  name: "jotai/react",
                  importNames: ["useAtomValueRawSync"],
                  message:
                    "Transition が効かなくなるので使わないでください。useAtomValue・useAtom で読みます",
                },
                {
                  // 既定のストアはモジュールに 1 つだけで、テストと Storybook のあいだで値が残る
                  name: "jotai/vanilla",
                  importNames: ["getDefaultStore"],
                  message:
                    "既定のストアは使わないでください。React の中は Provider のストアを、ルートではルーターの context の atomStore を使います",
                },
                {
                  name: "jotai",
                  importNames: ["useAtomValueRawSync"],
                  message:
                    "Transition が効かなくなるので使わないでください。useAtomValue・useAtom で読みます",
                },
                {
                  name: "jotai",
                  importNames: ["getDefaultStore"],
                  message:
                    "既定のストアは使わないでください。React の中は Provider のストアを、ルートではルーターの context の atomStore を使います",
                },
              ],
              patterns: [noDeepRelativeImport, noScriptExtensionOrIndex, noWorkspacePackageName],
            },
          ],
        },
      },
      {
        files: ["**/__tests__/**", "**/__setup__/**"],
        rules: {
          "typescript/consistent-type-assertions": "off",
        },
      },
    ],
    options: {
      typeAware: true,
      typeCheck: true,
    },
    jsPlugins: [
      { name: "vite-plus", specifier: "vite-plus/oxlint-plugin" },
      // ルールを 2 つ以上にするときは、definePlugin を lint/ の入口のファイルに分け、ここではそれを指す
      { name: "local", specifier: "./lint/noExportRename.ts" },
    ],
  },
  run: {
    tasks: {
      // GitHub Actions のワークフローの危ない書き方を止める。zizmor は npm で配られていないので uv で動かす。
      // 版は CI（.github/workflows/ci.yaml）とそろえる。ネットにつなぐ検査は CI に任せる
      // zizmor は入力を探すためにリポジトリ全体を読み、どのファイルを変えてもキャッシュが外れるので、入力を .github だけにする
      "lint:actions": {
        command: "uvx zizmor@1.33.1 --offline .",
        cache: { input: [".github/**"] },
      },
      // --root を変えて、下の test.include を読まずに動かす。
      // Vitest が結果を .vite-hooks/node_modules/ に書き、毎回キャッシュが外れるので、入力を絞る。
      // 道具の版を上げたときも動かし直すように、lockfile も入れる
      "test:hooks": {
        command: "vp test run --root .vite-hooks --globals",
        cache: { input: [".vite-hooks/**", "!.vite-hooks/node_modules/**", "pnpm-lock.yaml"] },
      },
    },
  },
  test: {
    // ルートの vp test では何も動かさない。テストは vp run test（各アプリの中で vp test）で動かす。フックのテストだけは、上の test:hooks で動かす。
    // - 設定がないと、各アプリの設定（web の jsdom など）を読まずに、すべての *.test.ts を Node で動かす
    // - projects で各アプリを指すと、Void の plugin がルートを自分のプロジェクトとみなし、ルートにファイルを作る
    include: [],
  },
});
