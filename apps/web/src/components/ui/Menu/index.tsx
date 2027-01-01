import { Menu as BaseMenu } from "@base-ui/react/menu";
import type { ComponentProps, ReactElement } from "react";

import styles from "./index.module.css";

// className・style・render を外した props の型。
// render で別の要素に替えると、そこから className と style も渡せてしまうので、一緒に外す
type Without<T> = Omit<T, "className" | "style" | "render">;

export const Root = BaseMenu.Root;

// Trigger の props。
// 省くと Base UI が button を描き、IconButton を中に置くとボタンが入れ子になるので、押す部品を render で必ず渡させる
type TriggerProps = Without<ComponentProps<typeof BaseMenu.Trigger>> & {
  /** 押す部品を 1 つ（`<IconButton aria-label="会話の操作">` など） */
  render: ReactElement;
};

export const Trigger = (props: TriggerProps) => <BaseMenu.Trigger {...props} />;

type PopupProps = Without<ComponentProps<typeof BaseMenu.Popup>> & {
  /** 押す部品のどちら側に出すか。場所が足りなければ反対側に回る */
  side?: ComponentProps<typeof BaseMenu.Positioner>["side"];
  /** 押す部品の、どこにそろえるか */
  align?: ComponentProps<typeof BaseMenu.Positioner>["align"];
};

export const Popup = ({ side = "bottom", align = "end", ...props }: PopupProps) => (
  <BaseMenu.Portal>
    {/* 押す部品との間は 4px（既定の文字サイズで --spacing-4 と同じ）。sideOffset は CSS の変数を読まないので、数値で渡す */}
    <BaseMenu.Positioner side={side} align={align} sideOffset={4} className={styles.positioner}>
      <BaseMenu.Popup {...props} className={styles.popup} />
    </BaseMenu.Positioner>
  </BaseMenu.Portal>
);

type ItemProps = Without<ComponentProps<typeof BaseMenu.Item>> & {
  /** `destructive` は、消すなどの取り消せない操作。字とアイコンを赤くする。赤だけでは取り消せない操作だと伝わらないので、アイコンと動詞を添え、いちばん下に置く */
  variant?: "default" | "destructive";
};

export const Item = ({ variant = "default", ...props }: ItemProps) => (
  <BaseMenu.Item {...props} className={styles.item} data-variant={variant} />
);

// LinkItem の props。
// 画面を移るには、ルーターのリンクで描かないと、ページを読み込み直してしまう。省くと素の a を描くので、render で必ず渡させる
type LinkItemProps = Without<ComponentProps<typeof BaseMenu.LinkItem>> & {
  /** TanStack Router の `Link` を 1 つ（`<Link to="/about" />`）。文字は `children` に書く */
  render: ReactElement;
};

/**
 * 画面を移る項目。
 * Base UI は、ページごと移るリンクを前提に、選んでもメニューを閉じない。ルーターで移ると画面が残るので、閉じるのを既定にする
 */
export const LinkItem = ({ closeOnClick = true, ...props }: LinkItemProps) => (
  <BaseMenu.LinkItem
    {...props}
    closeOnClick={closeOnClick}
    className={styles.item}
    data-variant="default"
  />
);

export const Separator = (props: Without<ComponentProps<typeof BaseMenu.Separator>>) => (
  <BaseMenu.Separator {...props} className={styles.separator} />
);
