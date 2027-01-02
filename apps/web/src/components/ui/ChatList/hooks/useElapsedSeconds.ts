import { useState, useSyncExternalStore } from "react";

// 秒の変わり目からの遅れを小さくするよう、1 秒より細かく見に行く。秒が変わらなければ描き直さない
const CHECK_INTERVAL_MILLISECONDS = 250;

// 今の時刻を持ち、見に行くたびに進める。
// useSyncExternalStore は、知らせるまで同じ値が返ることを前提にするので、読むたびに時計を見ない
const createClock = () => {
  let now = Date.now();
  return {
    getNow: () => now,
    subscribe: (onStoreChange: () => void) => {
      const intervalId = setInterval(() => {
        now = Date.now();
        onStoreChange();
      }, CHECK_INTERVAL_MILLISECONDS);
      return () => clearInterval(intervalId);
    },
  };
};

/**
 * 始めた時刻から今までの秒を返し、秒が変わるたびに描き直す。返す値は、返答中の時間の表示に渡す。
 */
export const useElapsedSeconds = (startedAt: Date): number => {
  const [clock] = useState(createClock);
  return useSyncExternalStore(clock.subscribe, () =>
    Math.max(0, Math.floor((clock.getNow() - startedAt.getTime()) / 1000)),
  );
};
