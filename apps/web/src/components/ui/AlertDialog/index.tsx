import { AlertDialog as BaseAlertDialog } from "@base-ui/react/alert-dialog";
import { useState } from "react";
import type { ComponentProps, PointerEvent, ReactElement } from "react";

import styles from "./index.module.css";

// className・style・render を外した props の型。
// render で別の要素に替えると、そこから className と style も渡せてしまうので、一緒に外す
type Without<T> = Omit<T, "className" | "style" | "render">;

export const Root = BaseAlertDialog.Root;

// Trigger の props。
// 省くと Base UI が button を描き、Button を中に置くとボタンが入れ子になるので、押す部品を render で必ず渡させる
type TriggerProps = Without<ComponentProps<typeof BaseAlertDialog.Trigger>> & {
  /** ダイアログを開く `Button` を 1 つ */
  render: ReactElement;
};

export const Trigger = (props: TriggerProps) => <BaseAlertDialog.Trigger {...props} />;

/**
 * ダイアログの本体。
 * 外を押しても閉じないので、弾ませて、ボタンで答えてほしいことを伝える。
 * Base UI は外を押したことを data 属性で知らせないので、data-nudging を自分で付ける
 */
export const Popup = (props: Without<ComponentProps<typeof BaseAlertDialog.Popup>>) => {
  const [isNudging, setIsNudging] = useState(false);

  // Viewport は画面全体を覆い、ダイアログの外を押すと、ここに届く
  const handleViewportPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) setIsNudging(true);
  };

  return (
    <BaseAlertDialog.Portal>
      <BaseAlertDialog.Backdrop className={styles.backdrop} />
      <BaseAlertDialog.Viewport
        className={styles.viewport}
        onPointerDown={handleViewportPointerDown}
      >
        <BaseAlertDialog.Popup
          {...props}
          className={styles.popup}
          data-nudging={isNudging || undefined}
          onAnimationEnd={() => setIsNudging(false)}
        />
      </BaseAlertDialog.Viewport>
    </BaseAlertDialog.Portal>
  );
};

export const Title = (props: Without<ComponentProps<typeof BaseAlertDialog.Title>>) => (
  <BaseAlertDialog.Title {...props} className={styles.title} />
);

export const Description = (props: Without<ComponentProps<typeof BaseAlertDialog.Description>>) => (
  <BaseAlertDialog.Description {...props} className={styles.description} />
);

type ActionsProps = {
  /** `Close` を 1 つか 2 つ。やめるほうを先に置く */
  children: ReactElement | ReactElement[];
};

export const Actions = ({ children }: ActionsProps) => (
  <div className={styles.actions}>{children}</div>
);

// Close の props。
// Trigger と同じく、ボタンが入れ子にならないよう、押す部品を render で必ず渡させる
type CloseProps = Without<ComponentProps<typeof BaseAlertDialog.Close>> & {
  /** ダイアログを閉じる `Button` を 1 つ。確かめるボタンは `variant="primary"`、取り消せない操作なら `variant="destructive"` にする */
  render: ReactElement;
};

export const Close = (props: CloseProps) => <BaseAlertDialog.Close {...props} />;
