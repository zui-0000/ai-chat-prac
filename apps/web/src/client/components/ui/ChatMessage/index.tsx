import { CheckIcon, CopyIcon } from "lucide-react";
import { type ReactNode, useId } from "react";

import { IconButton } from "#/client/components/ui/IconButton/index.tsx";
import { useCopyFeedback } from "#/client/hooks/useCopyFeedback.ts";

import styles from "./index.module.css";

// 置く位置や間隔は使う側の親が決めるので、className と style は受け付けない
type ChatMessageProps =
  | {
      /** 誰の発言か。`user` は人の発言で、右に寄せる */
      role: "user";
      /** 人が書いた文。改行はそのまま出す */
      children: string;
    }
  | {
      /** 誰の発言か。`assistant` は AI の返答で、列の幅いっぱいに置き、下にコピーのボタンを置く */
      role: "assistant";
      /** 返答の中身。Markdown の部品と、道具のパーツを並べて渡す */
      children: ReactNode;
      /** コピーのボタンでクリップボードに入れる、返答全体の文字 */
      copyText: string;
    };

export const ChatMessage = (props: ChatMessageProps) => {
  const nameId = useId();
  const { copyResult, statusMessage, handleCopy } = useCopyFeedback(
    props.role === "assistant" ? props.copyText : "",
  );

  return (
    <article className={styles.message} data-role={props.role} aria-labelledby={nameId}>
      <span id={nameId} className={styles.name}>
        {props.role === "user" ? "YOU" : "AI"}
      </span>
      <div className={styles.body}>{props.children}</div>
      {props.role === "assistant" && (
        <div className={styles.actions}>
          <IconButton aria-label="返答をコピーする" onClick={handleCopy}>
            {copyResult === "copied" ? <CheckIcon /> : <CopyIcon />}
          </IconButton>
          {/* ボタンの中の要素は読み上げで知らせないので、知らせはボタンの外に置く */}
          <span className={styles.status} role="status">
            {statusMessage}
          </span>
        </div>
      )}
    </article>
  );
};
