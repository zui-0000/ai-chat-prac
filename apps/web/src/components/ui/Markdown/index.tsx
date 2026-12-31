import { type MarkdownComponents, Markdown as TanStackMarkdown } from "@tanstack/markdown/react";

import { CodeBlock } from "~/components/ui/CodeBlock";

import { STREAMING_MARK_TAG_NAME } from "./utils/appendStreamingMark";
import { parseUntrustedMarkdown } from "./utils/parseUntrustedMarkdown";
import { toCodeBlockSource } from "./utils/toCodeBlockSource";

import styles from "./index.module.css";

const headingsLoweredByOneLevel = {
  h1: (props) => <h2 {...props} />,
  h2: (props) => <h3 {...props} />,
  h3: (props) => <h4 {...props} />,
  h4: (props) => <h5 {...props} />,
  h5: (props) => <h6 {...props} />,
} satisfies MarkdownComponents;

/**
 * HTML のタグを、代わりに描く部品に置き換える表。TanStack Markdown の `components` に渡す。
 * ここに無いタグ（`p`・`ul` など）は、そのままのタグで描かれる。
 *
 * | タグ | すること | 理由 |
 * | --- | --- | --- |
 * | `h1`〜`h5` | 1 段下の見出しにする | h1 を画面に 1 つだけにするため |
 * | `a` | 別のタブで開く属性を足す | 会話の画面から離れないようにするため |
 * | `input` | 名前を足す | タスクの印だと、読み上げで分かるようにするため |
 * | `figure` | 包みを外し、中身だけ出す | 名前のあるコードブロックに付く包みで、`CodeBlock` には要らないため |
 * | `figcaption` | 何も出さない | コードブロックの名前は、`CodeBlock` が上の行に出すため |
 * | `pre` | `CodeBlock` に替える | コードに色とコピーのボタンを付けるため |
 * | `table` | スクロールする `div` で包む | 広い表を、その中だけで横に動かすため |
 * | `STREAMING_MARK_TAG_NAME` | 点滅する四角を出す | 返答が流れている途中だと示すため |
 */
const components = {
  ...headingsLoweredByOneLevel,
  a: (props) => <a {...props} target="_blank" rel="noopener noreferrer" />,
  input: (props) => <input {...props} aria-label="完了" />,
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
  [STREAMING_MARK_TAG_NAME]: () => <span className={styles.streamingMark} />,
} satisfies MarkdownComponents;

// 置く位置や間隔は使う側の親が決めるので、className と style は受け付けない
type MarkdownProps = {
  /** 描く Markdown の文字（AI の返答など）。流れている途中の文字をそのまま渡してよい。HTML は字のまま出し、画像は代わりの文字にする */
  children: string;
  /** 返答が流れている途中か。`true` の間、最後の文のうしろに、点滅する四角の印を出す。コードブロックや区切りの線で終わっている間は出さない */
  isStreaming?: boolean;
};

export const Markdown = ({ children, isStreaming = false }: MarkdownProps) => (
  <div className={styles.markdown}>
    <TanStackMarkdown components={components}>
      {parseUntrustedMarkdown(children, { isStreaming })}
    </TanStackMarkdown>
  </div>
);
