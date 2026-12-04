import { Toast as BaseToast, type ToastRootToastObject } from "@base-ui/react/toast";
import { CircleAlertIcon, XIcon } from "lucide-react";

import { Button } from "#/client/components/ui/Button/index.tsx";
import { IconButton } from "#/client/components/ui/IconButton/index.tsx";

import styles from "./index.module.css";

type ToastItemProps = {
  toast: ToastRootToastObject;
};

export const ToastItem = ({ toast }: ToastItemProps) => (
  <BaseToast.Root toast={toast} swipeDirection={["up", "right"]} className={styles.toast}>
    {toast.type === "error" && <CircleAlertIcon className={styles.icon} />}
    <div className={styles.content}>
      <BaseToast.Title className={styles.title} />
      <BaseToast.Description className={styles.description} />
      {toast.actionProps && (
        <div className={styles.action}>
          <BaseToast.Action render={<Button />} />
        </div>
      )}
    </div>
    <div className={styles.close}>
      <BaseToast.Close
        render={
          <IconButton aria-label="閉じる">
            <XIcon />
          </IconButton>
        }
      />
    </div>
  </BaseToast.Root>
);
