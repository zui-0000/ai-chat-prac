import { type MarkdownComponents, Markdown as TanStackMarkdown } from "@tanstack/markdown/react";

import { parseUntrustedMarkdown } from "./utils/parseUntrustedMarkdown";

import styles from "./index.module.css";

const components = {
  a: (props) => <a {...props} target="_blank" rel="noopener noreferrer" />,
  // 返答の中で input になるのはタスクの印だけ。名前が無いと、読み上げで何の印か分からない
  input: (props) => <input {...props} aria-label="完了" />,
  // 横にはみ出す箱は、キーボードでもスクロールできるようにフォーカスを受ける
  pre: (props) => <pre {...props} tabIndex={0} />,
  table: (props) => (
    // region にすると、表が並んだときに同じ名前の landmark が増えるので、group にする
    <div className={styles.tableScroller} tabIndex={0} role="group" aria-label="表">
      <table {...props} />
    </div>
  ),
} satisfies MarkdownComponents;

// 置く位置や間隔は使う側の親が決めるので、className と style は受け付けない
type MarkdownProps = {
  /** 描く Markdown の文字（AI の返答など）。流れている途中の文字をそのまま渡してよい。HTML は字のまま出し、画像は代わりの文字にする */
  children: string;
};

export const Markdown = ({ children }: MarkdownProps) => (
  <div className={styles.markdown}>
    <TanStackMarkdown components={components}>{parseUntrustedMarkdown(children)}</TanStackMarkdown>
  </div>
);
