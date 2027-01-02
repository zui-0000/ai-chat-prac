import { createContext, use } from "react";
import type { RefObject } from "react";

// Root が持ち、中のパーツが読む値。
// PromptInput ごとの値で、画面をまたがないので、atom でなく context で配る
type PromptInputContextValue = {
  value: string;
  onValueChange: (value: string) => void;
  onStop: () => void;
  isResponding: boolean;
  isSendable: boolean;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
};

export const PromptInputContext = createContext<PromptInputContextValue | null>(null);

/** Root が配る値を読み、Textarea と Submit に渡す。Root の外で呼ぶと、エラーを投げる */
export const usePromptInput = () => {
  const context = use(PromptInputContext);
  if (context === null)
    throw new Error("PromptInput のパーツは PromptInput.Root の中に置いてください");
  return context;
};
