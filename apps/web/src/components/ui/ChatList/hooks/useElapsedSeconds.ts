import { useSyncExternalStore } from "react";

// 秒の変わり目からの遅れを小さくするよう、1 秒より細かく見に行く。値が変わらなければ描き直さない
const CHECK_INTERVAL_MILLISECONDS = 250;

const subscribe = (onStoreChange: () => void) => {
  const intervalId = setInterval(onStoreChange, CHECK_INTERVAL_MILLISECONDS);
  return () => clearInterval(intervalId);
};

/**
 * 始めた時刻から今までの秒を返し、秒が変わるたびに描き直す。返す値は、返答中の時間の表示に渡す。
 */
export const useElapsedSeconds = (startedAt: Date): number =>
  useSyncExternalStore(subscribe, () =>
    Math.max(0, Math.floor((Date.now() - startedAt.getTime()) / 1000)),
  );
