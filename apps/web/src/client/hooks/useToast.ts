import { Toast as BaseToast } from "@base-ui/react/toast";

import { type ToastOptions, toToastOptions } from "../utils/toToastOptions";

export const useToast = () => {
  const { add, close } = BaseToast.useToastManager();

  // 操作のボタンを押したときに閉じるので、id を先に決める
  const addToast = (options: ToastOptions) => {
    const id = options.id ?? crypto.randomUUID();
    return add(toToastOptions({ ...options, id }, () => close(id)));
  };

  return { add: addToast, close };
};
