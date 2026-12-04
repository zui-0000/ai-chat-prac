import { Toast as BaseToast } from "@base-ui/react/toast";
import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";

import * as Toast from "#/client/components/ui/Toast/index.tsx";

import { useToast } from "../useToast";

const wrapper = ({ children }: { children: ReactNode }) => (
  <Toast.Provider>{children}</Toast.Provider>
);

describe("useToast", () => {
  test("同じ id で出し直した場合、前の値を残さずに差し替えること", () => {
    const { result } = renderHook(
      () => ({ toasts: BaseToast.useToastManager().toasts, toast: useToast() }),
      {
        wrapper,
      },
    );

    act(() => {
      result.current.toast.add({
        id: "send",
        type: "error",
        title: "送信できませんでした",
        description: "通信が切れました。",
      });
    });
    act(() => {
      result.current.toast.add({ id: "send", title: "送信しました" });
    });

    expect(result.current.toasts).toHaveLength(1);
    expect(result.current.toasts[0]).toMatchObject({
      title: "送信しました",
      description: undefined,
      priority: undefined,
      timeout: undefined,
    });
  });
});
