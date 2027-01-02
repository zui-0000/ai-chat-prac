import { act, renderHook } from "@testing-library/react";

import { useElapsedSeconds } from "../useElapsedSeconds";

describe("useElapsedSeconds", () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date("2026-01-01T00:00:10.000Z") });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test("始めた時刻からの秒を返し、時間が進むと増えること", () => {
    const startedAt = new Date("2026-01-01T00:00:00.500Z");
    const { result } = renderHook(() => useElapsedSeconds(startedAt));
    expect(result.current).toBe(9);

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(result.current).toBe(10);
  });

  test("始めた時刻が手元の時計より先の場合、0 を返すこと", () => {
    const startedAt = new Date("2026-01-01T00:01:00.000Z");
    const { result } = renderHook(() => useElapsedSeconds(startedAt));

    expect(result.current).toBe(0);
  });

  test("外した場合、タイマーを残さないこと", () => {
    const startedAt = new Date("2026-01-01T00:00:00.000Z");
    const { unmount } = renderHook(() => useElapsedSeconds(startedAt));

    unmount();

    expect(vi.getTimerCount()).toBe(0);
  });
});
