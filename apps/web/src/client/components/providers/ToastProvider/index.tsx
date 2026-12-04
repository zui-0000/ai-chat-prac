import type { ReactNode } from "react";

import * as Toast from "#/client/components/ui/Toast/index.tsx";

type ToastProviderProps = {
  children: ReactNode;
};

export const ToastProvider = ({ children }: ToastProviderProps) => (
  <Toast.Provider>
    {children}
    <Toast.Viewport />
  </Toast.Provider>
);
