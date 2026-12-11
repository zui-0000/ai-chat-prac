import { lazy, Suspense } from "react";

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
 * 開発のときだけ、jotai の atom の値と変化を見る devtools を出す。
 *
 * jotai の Provider の内側に置く。見るのは、その Provider に渡したストア。
 */
export const JotaiDevTools = () =>
  LazyDevTools === null ? null : (
    <Suspense>
      <LazyDevTools />
    </Suspense>
  );
