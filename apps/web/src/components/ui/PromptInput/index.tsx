import { SendIcon, SquareIcon } from "lucide-react";
import { useRef } from "react";
import type { FormEvent, KeyboardEvent, MouseEvent } from "react";

import { IconButton } from "~/components/ui/IconButton";

import { isBlankAreaTarget } from "./utils/isBlankAreaTarget";
import { isPlainEnterKey } from "./utils/isPlainEnterKey";
import { isSendablePrompt } from "./utils/isSendablePrompt";
import { isSubmitKey } from "./utils/isSubmitKey";

import styles from "./index.module.css";

// PromptInput の props。
// 置く位置や間隔は使う側の親が決めるので、className と style は受け付けない
type PromptInputProps = {
  /** 読み上げる名前。案内の文字は書き始めると消えて名前にならないので、必ず渡す */
  "aria-label": string;
  /** 書く前に出す案内の文字 */
  placeholder?: string;
  /** 書いている文。送ったあとに空へ戻すのは、使う側が決める */
  value: string;
  /** 文が変わったときに、新しい文を受け取る */
  onValueChange: (value: string) => void;
  /** Enter か送るボタンで送るとき。空白だけのときと、返答の途中は呼ばない */
  onSubmit: () => void;
  /** 返答の途中に、止めるボタンを押したとき */
  onStop: () => void;
  /** 返答の途中か。`true` のあいだは、送るボタンの代わりに止めるボタンを出す */
  isResponding?: boolean;
};

export const PromptInput = ({ isResponding = false, ...props }: PromptInputProps) => {
  const isSendable = isSendablePrompt({ value: props.value, isResponding });
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // 既定の動きのままだと、書く欄のフォーカスがいったん外れ、光が消えてすぐ戻る
  const handleMouseDown = (event: MouseEvent<HTMLFormElement>) => {
    if (isBlankAreaTarget(event.target)) event.preventDefault();
  };

  const handleClick = (event: MouseEvent<HTMLFormElement>) => {
    if (isBlankAreaTarget(event.target)) textareaRef.current?.focus();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSendable) props.onSubmit();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (isPlainEnterKey(event)) event.preventDefault();
    if (isSubmitKey(event.nativeEvent)) event.currentTarget.form?.requestSubmit();
  };

  return (
    <form
      className={styles.promptInput}
      onMouseDown={handleMouseDown}
      onClick={handleClick}
      onSubmit={handleSubmit}
    >
      {/* Base UI に textarea の部品が無いので、素の textarea を使う */}
      <textarea
        ref={textareaRef}
        className={styles.textarea}
        aria-label={props["aria-label"]}
        placeholder={props.placeholder}
        value={props.value}
        enterKeyHint="send"
        onChange={(event) => props.onValueChange(event.target.value)}
        onKeyDown={handleKeyDown}
      />
      <div className={styles.footer}>
        {/* フォーカス中のボタンを消すか disabled にすると、ブラウザがフォーカスを外すので、1 つのボタンを入れ替え、focusableWhenDisabled にする */}
        <IconButton
          type={isResponding ? "button" : "submit"}
          variant="primary"
          aria-label={isResponding ? "止める" : "送る"}
          disabled={!isResponding && !isSendable}
          focusableWhenDisabled
          onClick={(event) => {
            if (!isResponding) return;
            // 止めると描き直しで type が submit に替わり、そのあとのクリックの既定の動きで、書きかけの文が送られる
            event.preventDefault();
            props.onStop();
          }}
        >
          {isResponding ? <SquareIcon /> : <SendIcon />}
        </IconButton>
      </div>
    </form>
  );
};
