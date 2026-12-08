import { type FocusEvent, useRef } from "react";

import { isNearEnd } from "../utils/isNearEnd";

const readSize = (viewport: HTMLElement) => ({
  scrollHeight: viewport.scrollHeight,
  clientHeight: viewport.clientHeight,
});

export const useStickToEnd = () => {
  const viewportElementRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const sizeBeforeResizeRef = useRef({ scrollHeight: 0, clientHeight: 0 });

  const viewportRef = (viewport: HTMLDivElement | null) => {
    viewportElementRef.current = viewport;
    const content = contentRef.current;
    if (viewport === null || content === null) {
      return;
    }
    // HTML には、スクロールを一番下から始める書き方が無い
    viewport.scrollTo({ top: viewport.scrollHeight });
    // ブラウザはスクロールの位置が 0 のときは位置を保たないので、発言が箱に収まる間に伸び始めると、下に付いていかない。
    // 箱が縮んだとき（下の入力欄が伸びたときなど）も、位置はそのままで一番下が外に出る
    sizeBeforeResizeRef.current = readSize(viewport);
    const observer = new ResizeObserver(() => {
      if (isNearEnd({ ...sizeBeforeResizeRef.current, scrollTop: viewport.scrollTop })) {
        viewport.scrollTo({ top: viewport.scrollHeight });
      }
      sizeBeforeResizeRef.current = readSize(viewport);
    });
    observer.observe(content);
    observer.observe(viewport);
    return () => observer.disconnect();
  };

  const handleScrollToEnd = () => {
    const viewport = viewportElementRef.current;
    if (viewport === null) {
      return;
    }
    const isReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isReducedMotion) {
      const sizeAtClick = readSize(viewport);
      // 動いている間に返答が伸びると、押したときの一番下で止まるので、動き終わりにもう一度下に合わせる。
      // 途中で上に戻されたときは、押したときの一番下に着かないので合わせない
      viewport.addEventListener(
        "scrollend",
        () => {
          if (isNearEnd({ ...sizeAtClick, scrollTop: viewport.scrollTop })) {
            viewport.scrollTo({ top: viewport.scrollHeight });
          }
        },
        { once: true },
      );
    }
    viewport.scrollTo({
      top: viewport.scrollHeight,
      behavior: isReducedMotion ? "instant" : "smooth",
    });
    viewport.focus({ preventScroll: true });
  };

  // 一番下に着いてボタンが隠れると、ブラウザがフォーカスを外し、行き先が無くなる。
  // ボタンを押さずにホイールで一番下まで動かしたときも、スクロールする箱に移す
  const handleScrollToEndBlur = (event: Pick<FocusEvent, "relatedTarget">) => {
    const viewport = viewportElementRef.current;
    if (viewport === null || event.relatedTarget !== null || !isNearEnd(viewport)) {
      return;
    }
    viewport.focus({ preventScroll: true });
  };

  return { viewportRef, contentRef, handleScrollToEnd, handleScrollToEndBlur };
};
