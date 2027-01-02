import { renderHook } from "@testing-library/react";
import type { ReactNode } from "react";

import { PromptInputContext, usePromptInput } from "../usePromptInput";

describe("usePromptInput", () => {
  test("Root の中で呼んだ場合、Root が配る値を返すこと", () => {
    const value = {
      value: "こんにちは",
      onValueChange: vi.fn<(value: string) => void>(),
      onStop: vi.fn<() => void>(),
      isResponding: false,
      isSendable: true,
      textareaRef: { current: null },
    };
    const wrapper = (props: { children: ReactNode }) => (
      <PromptInputContext value={value}>{props.children}</PromptInputContext>
    );

    const { result } = renderHook(() => usePromptInput(), { wrapper });

    expect(result.current).toBe(value);
  });

  test("Root の外で呼んだ場合、エラーを投げること", () => {
    expect(() => renderHook(() => usePromptInput())).toThrow(
      "PromptInput のパーツは PromptInput.Root の中に置いてください",
    );
  });
});
