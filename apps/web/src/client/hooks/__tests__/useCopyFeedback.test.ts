import { act, renderHook } from "@testing-library/react";

import { COPY_FEEDBACK } from "#/client/constants/copyFeedback.ts";

import { useCopyFeedback } from "../useCopyFeedback";

const stubClipboard = (writeText: (text: string) => Promise<void>) => {
  const clipboard = { writeText: vi.fn<typeof writeText>(writeText) };
  vi.stubGlobal("navigator", { clipboard });
  return clipboard;
};

describe("useCopyFeedback", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test("コピーできた場合、文字をクリップボードに入れ、コピーしたことを知らせること", async () => {
    const clipboard = stubClipboard(async () => {});
    const { result } = renderHook(() => useCopyFeedback("const a = 1;"));

    await act(() => result.current.copyToClipboard());

    expect(clipboard.writeText).toHaveBeenCalledWith("const a = 1;");
    expect(result.current.copyResult).toBe("copied");
    expect(result.current.statusMessage).toBe(COPY_FEEDBACK.messageByResult.copied);
  });

  test("コピーできなかった場合、できなかったことを知らせること", async () => {
    stubClipboard(async () => {
      throw new Error("denied");
    });
    const { result } = renderHook(() => useCopyFeedback("const a = 1;"));

    await act(() => result.current.copyToClipboard());

    expect(result.current.copyResult).toBe("failed");
    expect(result.current.statusMessage).toBe(COPY_FEEDBACK.messageByResult.failed);
  });

  test("知らせてから決まった時間がたった場合、知らせを消すこと", async () => {
    stubClipboard(async () => {});
    const { result } = renderHook(() => useCopyFeedback("const a = 1;"));

    await act(() => result.current.copyToClipboard());
    act(() => {
      vi.advanceTimersByTime(COPY_FEEDBACK.hideAfterMs);
    });

    expect(result.current.copyResult).toBeNull();
    expect(result.current.statusMessage).toBe("");
  });

  test("知らせている途中に続けて押した場合、前と違う文で知らせ直し、時間を数え直すこと", async () => {
    stubClipboard(async () => {});
    const { result } = renderHook(() => useCopyFeedback("const a = 1;"));

    await act(() => result.current.copyToClipboard());
    const firstMessage = result.current.statusMessage;
    act(() => {
      vi.advanceTimersByTime(COPY_FEEDBACK.hideAfterMs - 1);
    });
    await act(() => result.current.copyToClipboard());
    act(() => {
      vi.advanceTimersByTime(1);
    });

    expect(result.current.copyResult).toBe("copied");
    expect(result.current.statusMessage).not.toBe(firstMessage);
  });
});
