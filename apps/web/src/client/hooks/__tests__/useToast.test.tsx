import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";

import { useToastList } from "#/client/components/ui/Toast/hooks/useToastList.ts";
import * as Toast from "#/client/components/ui/Toast/index.tsx";

import { useToast } from "../useToast";

const wrapper = ({ children }: { children: ReactNode }) => (
  <Toast.Provider>{children}</Toast.Provider>
);

describe("useToast", () => {
  test("同じ id で出し直した場合、前の値を残さずに差し替えること", () => {
    const { result } = renderHook(() => ({ toasts: useToastList(), toast: useToast() }), {
      wrapper,
    });

    act(() => {
      result.current.toast.add({
        id: "send",
        type: "error",
        title: "送れませんでした",
        description: "通信が切れました。",
      });
    });
    act(() => {
      result.current.toast.add({ id: "send", title: "送れました" });
    });

    expect(result.current.toasts).toHaveLength(1);
    expect(result.current.toasts[0]).toMatchObject({
      title: "送れました",
      description: undefined,
      priority: undefined,
      timeout: undefined,
    });
  });
});
