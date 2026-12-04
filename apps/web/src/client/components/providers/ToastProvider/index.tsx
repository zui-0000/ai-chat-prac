import type { ReactNode } from "react";

import * as Toast from "#/client/components/ui/Toast/index.tsx";

type ToastProviderProps = {
  children: ReactNode;
};

/**
 * アプリのどこからでも、`useToast` でトーストを出せるようにする。
 * `useToast` はこの内側でしか使えず、置き場所が 2 つあると、トーストが別々の一覧に分かれて同じ右上に重なるので、
 * App.tsx でアプリ全体を 1 つだけ包む。
 */
export const ToastProvider = ({ children }: ToastProviderProps) => (
  <Toast.Provider>
    {children}
    <Toast.Viewport />
  </Toast.Provider>
);
