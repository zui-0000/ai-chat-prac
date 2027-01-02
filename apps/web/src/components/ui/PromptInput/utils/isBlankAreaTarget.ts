/**
 * 押されたものが、PromptInput の余白かを返す。
 * 中に置いた部品や Portal で出したポップアップを余白と取り違えないように、印（data-blank-area）を付けた要素そのものだけを余白とみなす
 */
export const isBlankAreaTarget = (target: EventTarget | null) =>
  target instanceof HTMLElement && target.dataset.blankArea !== undefined;
