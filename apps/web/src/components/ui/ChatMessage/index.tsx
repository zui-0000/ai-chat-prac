import { CheckIcon, CopyIcon } from "lucide-react";
import { type ReactNode, useId } from "react";

import { IconButton } from "~/components/ui/IconButton";
import * as Tooltip from "~/components/ui/Tooltip";
import { useCopyFeedback } from "~/hooks/useCopyFeedback";
import { formatHhMm } from "~/utils/formatTime";

import styles from "./index.module.css";

// ChatMessage の props。
// 置く位置や間隔は使う側の親が決めるので、className と style は受け付けない
type ChatMessageProps = {
  /** 送った日時。時と分だけを出す */
  sentAt: Date;
  /** 発言のすぐ下、時刻の上に出すもの。送れなかった理由や、返答が切れたことを知らせる部品を渡す */
  notice?: ReactNode;
} & (
  | {
      /** 誰の発言か。`user` は人の発言で、右に寄せる */
      role: "user";
      /** 人が書いた文。改行はそのまま出し、コピーのボタンでもこの文を入れる。文が無いと送れないので、空の文字は渡さない */
      children: string;
      /** 吹き出しの中の、文の上に縦に並べるもの。付けたファイルの部品を渡す */
      attachments?: ReactNode;
    }
  | {
      /** 誰の発言か。`assistant` は AI の返答で、列の幅いっぱいに置く */
      role: "assistant";
      /** 返答の中身。Markdown の部品と、道具のパーツを並べて渡す */
      children: ReactNode;
      /** コピーのボタンでクリップボードに入れる、返答全体の文字 */
      copyText: string;
    }
);

export const ChatMessage = (props: ChatMessageProps) => {
  const nameId = useId();
  const { copyResult, statusMessage, handleCopy } = useCopyFeedback(
    props.role === "user" ? props.children : props.copyText,
  );
  const copyLabel = props.role === "user" ? "発言をコピーする" : "返答をコピーする";

  return (
    <article className={styles.message} data-role={props.role} aria-labelledby={nameId}>
      {/* aria-label にすると、一覧（role="log"）に足された発言を読み上げソフトが自動で知らせるときに、名前が抜けることがあるので、見えない文字で置く */}
      <span id={nameId} className={styles.name}>
        {props.role === "user" ? "YOU" : "AI"}
      </span>
      <div className={styles.content}>
        {props.role === "user" ? (
          <>
            <div className={styles.attachments}>{props.attachments}</div>
            <div className={styles.text}>{props.children}</div>
          </>
        ) : (
          props.children
        )}
      </div>
      <div className={styles.notice}>{props.notice}</div>
      <div className={styles.footer}>
        <time dateTime={props.sentAt.toISOString()}>{formatHhMm(props.sentAt)}</time>
        <div className={styles.actions}>
          <Tooltip.Root>
            <Tooltip.Trigger
              render={
                <IconButton aria-label={copyLabel} size="small" onClick={handleCopy}>
                  {copyResult === "copied" ? <CheckIcon /> : <CopyIcon />}
                </IconButton>
              }
            />
            <Tooltip.Popup>{copyLabel}</Tooltip.Popup>
          </Tooltip.Root>
        </div>
        {/* ボタンの中の要素は読み上げで知らせないので、コピーの結果の文はボタンの外に置く */}
        <span role="status">{statusMessage}</span>
      </div>
    </article>
  );
};
