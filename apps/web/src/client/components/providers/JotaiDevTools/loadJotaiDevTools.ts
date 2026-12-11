/**
 * 開発のときだけ jotai-devtools を読み込む。本番では何もしない。
 *
 * devtools は、読み込んだときに jotai の `createStore` を差し替え、そのあとに作ったストアの中だけを見られる。
 * そのため、ストアを作る前に呼んで待つ。
 */
export const loadJotaiDevTools = async () => {
  if (import.meta.env.DEV) {
    await import("jotai-devtools");
  }
};
