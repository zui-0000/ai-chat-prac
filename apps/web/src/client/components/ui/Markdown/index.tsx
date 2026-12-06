import { type MarkdownComponents, Markdown as TanStackMarkdown } from "@tanstack/markdown/react";

import { CodeBlock } from "#/client/components/ui/CodeBlock/index.tsx";

import { parseUntrustedMarkdown } from "./utils/parseUntrustedMarkdown";
import { toCodeBlockSource } from "./utils/toCodeBlockSource";

import styles from "./index.module.css";

const components = {
  a: (props) => <a {...props} target="_blank" rel="noopener noreferrer" />,
  // 返答の中で input になるのはタスクの印だけ。名前が無いと、読み上げで何の印か分からない
  input: (props) => <input {...props} aria-label="完了" />,
  // 名前のあるコードブロックは figure と figcaption で包まれて来る。名前は CodeBlock の帯に出すので、包みを外す
  figure: ({ children }) => children,
  figcaption: () => null,
  pre: (props) => (
    <div data-boxed>
      <CodeBlock {...toCodeBlockSource(props)} />
    </div>
  ),
  table: (props) => (
    // region にすると、表が並んだときに同じ名前の landmark が増えるので、group にする
    <div className={styles.tableScroller} data-boxed tabIndex={0} role="group" aria-label="表">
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
