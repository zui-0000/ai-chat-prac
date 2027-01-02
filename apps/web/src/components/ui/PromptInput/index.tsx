import { SendIcon, SquareIcon } from "lucide-react";
import { createContext, use, useRef } from "react";
import type { KeyboardEvent, MouseEvent, ReactNode, RefObject, SubmitEvent } from "react";

import { IconButton } from "~/components/ui/IconButton";

import { isBlankAreaTarget } from "./utils/isBlankAreaTarget";
import { isPlainEnterKey } from "./utils/isPlainEnterKey";
import { isSendablePrompt } from "./utils/isSendablePrompt";
import { isSubmitKey } from "./utils/isSubmitKey";

import styles from "./index.module.css";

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

const PromptInputContext = createContext<PromptInputContextValue | null>(null);

/** Root が配る値を読み、Textarea と Submit に渡す。Root の外で呼ぶと、エラーを投げる */
const usePromptInput = () => {
  const context = use(PromptInputContext);
  if (context === null) throw new Error("PromptInput のパーツは PromptInput.Root の中に置く");
  return context;
};

// Root の props。
// 置く位置や間隔は使う側の親が決めるので、className と style は受け付けない
type RootProps = {
  /** 書いている文。送ったあとに空へ戻すのは、使う側が決める */
  value: string;
  /** 文が変わったときに、新しい文を受け取る */
  onValueChange: (value: string) => void;
  /** Enter か `PromptInput.Submit` で送るとき。空白だけのときと、返答の途中は呼ばない */
  onSubmit: () => void;
  /** 返答の途中に、止めるボタンを押したとき */
  onStop: () => void;
  /** 返答の途中か。`true` のあいだは、`PromptInput.Submit` が止めるボタンに替わる */
  isResponding?: boolean;
  /** 要るなら `PromptInput.Header`、続けて `PromptInput.Textarea` と `PromptInput.Footer` */
  children: ReactNode;
};

export const Root = ({ isResponding = false, ...props }: RootProps) => {
  const isSendable = isSendablePrompt({ value: props.value, isResponding });
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // 既定の動きのままだと、`PromptInput.Textarea` のフォーカスがいったん外れ、フォーカスの線と影が消えてすぐ戻る
  const handleMouseDown = (event: MouseEvent<HTMLFormElement>) => {
    if (isBlankAreaTarget(event.target)) event.preventDefault();
  };

  const handleClick = (event: MouseEvent<HTMLFormElement>) => {
    if (isBlankAreaTarget(event.target)) textareaRef.current?.focus();
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSendable) props.onSubmit();
  };

  return (
    <PromptInputContext
      value={{
        value: props.value,
        onValueChange: props.onValueChange,
        onStop: props.onStop,
        isResponding,
        isSendable,
        textareaRef,
      }}
    >
      <form
        className={styles.root}
        data-blank-area
        onMouseDown={handleMouseDown}
        onClick={handleClick}
        onSubmit={handleSubmit}
      >
        {props.children}
      </form>
    </PromptInputContext>
  );
};

type HeaderProps = {
  /** 返信先の引用、付けたファイルの順に渡す */
  children: ReactNode;
};

export const Header = (props: HeaderProps) => (
  <div className={styles.header} data-blank-area>
    {props.children}
  </div>
);

type TextareaProps = {
  /** 読み上げる名前。案内の文字は書き始めると消えて名前にならないので、必ず渡す */
  "aria-label": string;
  /** 書く前に出す案内の文字 */
  placeholder?: string;
};

export const Textarea = (props: TextareaProps) => {
  const { value, onValueChange, textareaRef } = usePromptInput();

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (isPlainEnterKey(event)) event.preventDefault();
    if (isSubmitKey(event.nativeEvent)) event.currentTarget.form?.requestSubmit();
  };

  return (
    // Base UI に textarea の部品が無いので、素の textarea を使う
    <textarea
      ref={textareaRef}
      className={styles.textarea}
      aria-label={props["aria-label"]}
      placeholder={props.placeholder}
      value={value}
      enterKeyHint="send"
      onChange={(event) => onValueChange(event.target.value)}
      onKeyDown={handleKeyDown}
    />
  );
};

type FooterProps = {
  /** 左に寄せる `PromptInput.Tools`（要るなら）、右に並べる部品、`PromptInput.Submit` の順に渡す */
  children: ReactNode;
};

export const Footer = (props: FooterProps) => (
  <div className={styles.footer} data-blank-area>
    {props.children}
  </div>
);

type ToolsProps = {
  /** 書く文に足すための操作（ファイルを付けるボタンなど） */
  children: ReactNode;
};

export const Tools = (props: ToolsProps) => (
  <div className={styles.tools} data-blank-area>
    {props.children}
  </div>
);

export const Submit = () => {
  const { onStop, isResponding, isSendable } = usePromptInput();

  return (
    // フォーカス中のボタンを消すか disabled にすると、ブラウザがフォーカスを外すので、1 つのボタンを入れ替え、focusableWhenDisabled にする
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
        onStop();
      }}
    >
      {isResponding ? <SquareIcon /> : <SendIcon />}
    </IconButton>
  );
};
