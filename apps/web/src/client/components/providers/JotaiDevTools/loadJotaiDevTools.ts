/** devtools は読み込んだときに jotai の `createStore` を差し替え、そのあとに作ったストアしか見られない。ストアを作る前に呼んで待つ。 */
export const loadJotaiDevTools = async () => {
  if (import.meta.env.DEV) {
    await import("jotai-devtools");
  }
};
