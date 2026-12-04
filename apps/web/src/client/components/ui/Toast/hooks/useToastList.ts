import { Toast as BaseToast } from "@base-ui/react/toast";

export const useToastList = () => BaseToast.useToastManager().toasts;
