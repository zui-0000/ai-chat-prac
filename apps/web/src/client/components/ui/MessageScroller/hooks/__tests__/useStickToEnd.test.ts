import { act, renderHook } from "@testing-library/react";

import { useStickToEnd } from "../useStickToEnd";

type ScrollSize = {
  scrollHeight: number;
  clientHeight: number;
  scrollTop: number;
};

type ResizeObserverInstance = {
  callback: ResizeObserverCallback;
  observer: ResizeObserver;
};

const setSize = (viewport: HTMLElement, size: Partial<ScrollSize>) => {
  Object.entries(size).forEach(([key, value]) => {
    Object.defineProperty(viewport, key, { value, configurable: true });
  });
};

const createViewport = (size: ScrollSize) => {
  const viewport = document.createElement("div");
  viewport.tabIndex = 0;
  document.body.appendChild(viewport);
  setSize(viewport, size);
  const scrollTo = vi.fn<(options: ScrollToOptions) => void>();
  Object.defineProperty(viewport, "scrollTo", { value: scrollTo });
  const focus = vi.spyOn(viewport, "focus");
  return { viewport, scrollTo, focus };
};

const stubResizeObserver = () => {
  const instances: ResizeObserverInstance[] = [];
  const observe = vi.fn<ResizeObserver["observe"]>();
  const disconnect = vi.fn<ResizeObserver["disconnect"]>();
  class ResizeObserverStub implements ResizeObserver {
    observe = observe;
    unobserve = vi.fn<ResizeObserver["unobserve"]>();
    disconnect = disconnect;
    constructor(callback: ResizeObserverCallback) {
      instances.push({ callback, observer: this });
    }
  }
  vi.stubGlobal("ResizeObserver", ResizeObserverStub);
  const notifyResize = () => {
    instances.forEach(({ callback, observer }) => callback([], observer));
  };
  return { observe, disconnect, notifyResize };
};

const stubReducedMotion = (isReducedMotion: boolean) => {
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: isReducedMotion, media: query }));
};

// 箱が 400、中身が 1000 で、一番下（600）にいる
const AT_END = { scrollHeight: 1000, clientHeight: 400, scrollTop: 600 };

const renderAttached = (size: ScrollSize) => {
  const resizeObserver = stubResizeObserver();
  const { viewport, scrollTo, focus } = createViewport(size);
  const content = document.createElement("div");
  const { result } = renderHook(() => useStickToEnd());
  result.current.contentRef.current = content;
  const detach = result.current.viewportRef(viewport);
  return { result, viewport, content, scrollTo, focus, detach, ...resizeObserver };
};

describe("useStickToEnd", () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  describe("viewportRef", () => {
    test("箱が付いた場合、一番下へ動かし、中身と箱の大きさを見始めること", () => {
      const { viewport, content, scrollTo, observe } = renderAttached(AT_END);

      expect(scrollTo).toHaveBeenCalledWith({ top: 1000 });
      expect(observe).toHaveBeenCalledWith(content);
      expect(observe).toHaveBeenCalledWith(viewport);
    });

    test("大きさが変わる前に一番下にいた場合、変わったあとも一番下へ動かすこと", () => {
      const { viewport, scrollTo, notifyResize } = renderAttached(AT_END);
      scrollTo.mockClear();

      setSize(viewport, { scrollHeight: 1200 });
      notifyResize();

      expect(scrollTo).toHaveBeenCalledWith({ top: 1200 });
    });

    test("箱が縮む前に一番下にいた場合、縮んだあとも一番下へ動かすこと", () => {
      const { viewport, scrollTo, notifyResize } = renderAttached(AT_END);
      scrollTo.mockClear();

      setSize(viewport, { clientHeight: 360 });
      notifyResize();

      expect(scrollTo).toHaveBeenCalledWith({ top: 1000 });
    });

    test("大きさが変わる前に上に戻していた場合、動かさないこと", () => {
      const { viewport, scrollTo, notifyResize } = renderAttached({ ...AT_END, scrollTop: 100 });
      scrollTo.mockClear();

      setSize(viewport, { scrollHeight: 1200 });
      notifyResize();

      expect(scrollTo).not.toHaveBeenCalled();
    });

    test("箱が外れた場合、大きさを見るのをやめること", () => {
      const { detach, disconnect } = renderAttached(AT_END);

      detach?.();

      expect(disconnect).toHaveBeenCalled();
    });
  });

  describe("handleScrollToEnd", () => {
    test("動きを減らす設定の場合、一気に一番下へ動かし、箱にフォーカスを移すこと", () => {
      stubReducedMotion(true);
      const { result, scrollTo, focus } = renderAttached({ ...AT_END, scrollTop: 100 });

      act(() => result.current.handleScrollToEnd());

      expect(scrollTo).toHaveBeenLastCalledWith({ top: 1000, behavior: "instant" });
      expect(focus).toHaveBeenCalledWith({ preventScroll: true });
    });

    test("動き終わりまでに中身が伸びた場合、もう一度一番下に合わせること", () => {
      stubReducedMotion(false);
      const { result, viewport, scrollTo } = renderAttached({ ...AT_END, scrollTop: 100 });

      act(() => result.current.handleScrollToEnd());
      setSize(viewport, { scrollHeight: 1150, scrollTop: 600 });
      viewport.dispatchEvent(new Event("scrollend"));

      expect(scrollTo).toHaveBeenLastCalledWith({ top: 1150 });
    });

    test("動いている途中で上に戻された場合、動き終わりに一番下へ合わせないこと", () => {
      stubReducedMotion(false);
      const { result, viewport, scrollTo } = renderAttached({ ...AT_END, scrollTop: 100 });

      act(() => result.current.handleScrollToEnd());
      setSize(viewport, { scrollTop: 200 });
      viewport.dispatchEvent(new Event("scrollend"));

      expect(scrollTo).toHaveBeenLastCalledWith({ top: 1000, behavior: "smooth" });
    });
  });

  describe("handleScrollToEndBlur", () => {
    test("一番下でフォーカスの行き先が無い場合、箱にフォーカスを移すこと", () => {
      const { result, focus } = renderAttached(AT_END);

      result.current.handleScrollToEndBlur({ relatedTarget: null });

      expect(focus).toHaveBeenCalledWith({ preventScroll: true });
    });

    test("フォーカスの行き先がある場合、フォーカスを動かさないこと", () => {
      const { result, focus } = renderAttached(AT_END);

      result.current.handleScrollToEndBlur({ relatedTarget: document.body });

      expect(focus).not.toHaveBeenCalled();
    });

    test("一番下でない場合、フォーカスを動かさないこと", () => {
      const { result, focus } = renderAttached({ ...AT_END, scrollTop: 100 });

      result.current.handleScrollToEndBlur({ relatedTarget: null });

      expect(focus).not.toHaveBeenCalled();
    });
  });
});
