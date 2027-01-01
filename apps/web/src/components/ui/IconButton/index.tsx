import { Button as BaseButton } from "@base-ui/react/button";
import type { ComponentProps, ReactElement } from "react";

import styles from "./index.module.css";

// IconButton の props。
// 字が無いので、読み上げる名前を必ず渡させる。aria-labelledby を一緒に渡すと、そちらが名前になり aria-label が読まれないので外す。
// render で別の要素に替えると、そこから className と style も渡せてしまうので、一緒に外す。type は Base UI が button を既定にする
type IconButtonProps = Omit<
  ComponentProps<typeof BaseButton>,
  "className" | "style" | "render" | "nativeButton" | "children" | "aria-label" | "aria-labelledby"
> & {
  /** 読み上げる名前。押すと何が起きるかを書く（「コピーする」など） */
  "aria-label": string;
  /** lucide-react のアイコンを 1 つ */
  children: ReactElement;
  /** `primary` はチャットの入力欄の送る・止めるだけ。面と文字の明るさを反転して塗る */
  variant?: "primary" | "default";
  /** `small` は、本文のそばに並べる控えめな操作（発言の下のコピーなど）。見た目だけ小さくし、押せる範囲は変えない */
  size?: "default" | "small";
};

export const IconButton = ({
  variant = "default",
  size = "default",
  ...props
}: IconButtonProps) => (
  <BaseButton {...props} className={styles.iconButton} data-variant={variant} data-size={size} />
);
