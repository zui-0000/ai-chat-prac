import type { ReactNode } from "react";

import * as Toast from "#/client/components/ui/Toast/index.tsx";

type ToastProviderProps = {
  children: ReactNode;
};

/**
 * アプリのどこからでも、`useToast` でトーストを出せるようにする。
 *
 * 使う画面（pages）にだけ置かないのは、次のことが起きるため。
 * - 画面を移ると、出ているトーストが画面と一緒に消える。返事を待つ間に移ると、あとから返った失敗も知らせられない
 * - `useToast` はこの内側でしか使えないので、その画面の外（レイアウトに置く会話の一覧など）から出せない
 * - 置き場所が 2 つあると、トーストが別々の一覧に分かれ、同じ右上に重なる
 *
 * そのため App.tsx でアプリ全体を 1 つだけ包む。トーストが無いときに描くのは空の「通知」の領域だけなので、ほかの画面の邪魔はしない。
 */
export const ToastProvider = ({ children }: ToastProviderProps) => (
  <Toast.Provider>
    {children}
    <Toast.Viewport />
  </Toast.Provider>
);
