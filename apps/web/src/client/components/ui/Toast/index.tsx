import { Toast as BaseToast } from "@base-ui/react/toast";

import { useToastList } from "./hooks/useToastList";
import { ToastItem } from "./ToastItem";

import styles from "./index.module.css";

export const Provider = BaseToast.Provider;

export const Viewport = () => {
  const toasts = useToastList();

  return (
    <BaseToast.Portal>
      <BaseToast.Viewport aria-label="通知" className={styles.viewport}>
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} />
        ))}
      </BaseToast.Viewport>
    </BaseToast.Portal>
  );
};
