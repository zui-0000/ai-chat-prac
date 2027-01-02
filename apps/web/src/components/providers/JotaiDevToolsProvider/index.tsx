import { lazy, Suspense } from "react";

// 開発のときだけ読み込む jotai の devtools。
// 本番のバンドルに入れない。devtools は画面の部品（Mantine）を丸ごと抱えていて大きい
const LazyDevTools = import.meta.env.DEV
  ? lazy(async () => {
      const [{ DevTools }] = await Promise.all([
        import("jotai-devtools"),
        import("jotai-devtools/styles.css"),
      ]);
      return { default: DevTools };
    })
  : null;

/**
 * 開発のときだけ、jotai の devtools を出す。
 * 見るのは jotai の Provider に渡したストアなので、その Provider の内側に置く
 */
export const JotaiDevToolsProvider = () =>
  LazyDevTools === null ? null : (
    <Suspense>
      <LazyDevTools />
    </Suspense>
  );
