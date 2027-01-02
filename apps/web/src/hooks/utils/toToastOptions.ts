/**
 * トーストを出すときに、呼ぶ側が指定する値。
 * エラーは、消えると読み落とすので閉じるまで残し、読み上げも割り込ませる。使う側で変えられないよう、timeout と priority は受け取らない
 */
export type ToastOptions = {
  /** 同じ id で出し直すと、増やさずに中身を差し替える */
  id?: string;
  /** `error` は、閉じるまで残し、読み上げで割り込んで伝える */
  type?: "default" | "error";
  /** 何が起きたか */
  title: string;
  /** 次にすること */
  description?: string;
  /** その場でできる操作を 1 つ（「やり直す」など）。押すと、トーストも閉じる */
  action?: { label: string; onClick: () => void };
};

/**
 * ToastOptions を、Base UI のトーストに渡す値にする。
 * 同じ id で出し直すと、Base UI は前の値に重ねるので、省いた値も undefined で渡して前の値を消す。
 * Base UI は操作のボタンを押しても閉じないので、先に閉じてから操作を呼ぶ（あとで閉じると、操作の中で同じ id で出し直したものまで閉じる）
 */
export const toToastOptions = (
  { id, type = "default", title, description, action }: ToastOptions,
  close: () => void,
) => ({
  id,
  type,
  title,
  description,
  priority: type === "error" ? ("high" as const) : undefined,
  timeout: type === "error" ? 0 : undefined,
  actionProps: action && {
    children: action.label,
    onClick: () => {
      close();
      action.onClick();
    },
  },
});
