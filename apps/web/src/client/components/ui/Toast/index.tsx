import { Toast as BaseToast } from "@base-ui/react/toast";

import { ToastList } from "./ToastList";

import styles from "./index.module.css";

export const Provider = BaseToast.Provider;

export const Viewport = () => (
  <BaseToast.Portal>
    <BaseToast.Viewport aria-label="通知" className={styles.viewport}>
      <ToastList />
    </BaseToast.Viewport>
  </BaseToast.Portal>
);
