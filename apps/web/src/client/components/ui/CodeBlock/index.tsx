import { Toggle } from "@base-ui/react/toggle";
import { CheckIcon, CopyIcon, WrapTextIcon } from "lucide-react";

import { IconButton } from "#/client/components/ui/IconButton/index.tsx";
import { useCopyFeedback } from "#/client/hooks/useCopyFeedback.ts";

import { TOKEN_COLOR_BY_CLASS } from "./constants/tokenColorByClass";
import { splitIntoHighlightTokens } from "./utils/splitIntoHighlightTokens";
import { toLanguageLabel } from "./utils/toLanguageLabel";

import styles from "./index.module.css";

type CodeBlockProps = {
  /** 出すコード。流れている途中の字をそのまま渡してよい */
  code: string;
  /** コードの言語（`ts`・`bash` など）。帯に正式な名前（`ts` なら TypeScript）で出し、色の付け方を選ぶ。知らない言語は渡した名前のまま、色を付けずに出す */
  language?: string;
  /** コードブロックの名前（ファイル名など）。帯に、言語の代わりに出す */
  title?: string;
};

export const CodeBlock = ({ code, language, title }: CodeBlockProps) => {
  const label = title ?? toLanguageLabel(language);
  const { copyResult, statusMessage, handleCopy } = useCopyFeedback(code);

  return (
    <div className={styles.codeBlock}>
      <div className={styles.header}>
        <span className={styles.label}>{label}</span>
        {/* ボタンの中の要素は読み上げで知らせないので、知らせはボタンの外に置く */}
        <span className={styles.status} role="status">
          {statusMessage}
        </span>
        {/* 押した状態は Base UI の Toggle が持ち、付ける aria-pressed を CSS が読んで折り返すので、onClick も state も持たない */}
        <Toggle
          render={
            <IconButton
              aria-label={label === undefined ? "行を折り返す" : `${label} の行を折り返す`}
            >
              <WrapTextIcon />
            </IconButton>
          }
        />
        <IconButton
          aria-label={label === undefined ? "コードをコピーする" : `${label} のコードをコピーする`}
          onClick={handleCopy}
        >
          {copyResult === "copied" ? <CheckIcon /> : <CopyIcon />}
        </IconButton>
      </div>
      {/* 横にはみ出すコードの領域は、キーボードでもスクロールできるようにフォーカスを受ける */}
      <pre className={styles.code} tabIndex={0}>
        <code>
          {splitIntoHighlightTokens(code, language).map((token, index) => {
            const color =
              token.className === undefined ? undefined : TOKEN_COLOR_BY_CLASS[token.className];
            return (
              <span key={index} className={color === undefined ? undefined : styles[color]}>
                {token.value}
              </span>
            );
          })}
        </code>
      </pre>
    </div>
  );
};
