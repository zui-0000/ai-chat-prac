import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible";
import { ChevronRightIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

import styles from "./index.module.css";

// className・style・render を外した props の型。
// render で別の要素に替えると、そこから className と style も渡せてしまうので、一緒に外す
type Without<T> = Omit<T, "className" | "style" | "render">;

// Root の props。
// 中が空なら区切りごと出さないので、押せない状態は持たない（Trigger からも外す）
type RootProps = Omit<Without<ComponentProps<typeof BaseCollapsible.Root>>, "disabled">;

export const Root = (props: RootProps) => (
  <BaseCollapsible.Root {...props} className={styles.root} />
);

// Trigger の props。
// 見出しの行そのものを押す部品として描くので、押す部品を render で受け取らない。字が無いと矢印だけになり、読み上げる名前が無くなるので、children を必須にする
type TriggerProps = Omit<
  Without<ComponentProps<typeof BaseCollapsible.Trigger>>,
  "children" | "disabled"
> & {
  /** 区切りの見出しの字（「対応済み（3 件）」など）。開いているかを示す矢印は、部品が右端に付ける */
  children: ReactNode;
};

export const Trigger = ({ children, ...props }: TriggerProps) => (
  <BaseCollapsible.Trigger {...props} className={styles.trigger}>
    <span className={styles.label}>{children}</span>
    <ChevronRightIcon className={styles.icon} />
  </BaseCollapsible.Trigger>
);

// Panel の props。
// 中が空なら区切りごと出さないので、中身を必須にする
type PanelProps = Omit<Without<ComponentProps<typeof BaseCollapsible.Panel>>, "children"> & {
  /** 開いたときに見せる中身 */
  children: ReactNode;
};

/**
 * 開いたときに中身を見せるパネル。
 * Base UI は高さ 0 のパネルの scrollHeight で開く高さを測るので、親の高さに合わせる中身（ChatList など）では 0 になる。高さを決めない div で包む
 */
export const Panel = ({ children, ...props }: PanelProps) => (
  <BaseCollapsible.Panel {...props} className={styles.panel}>
    <div>{children}</div>
  </BaseCollapsible.Panel>
);
