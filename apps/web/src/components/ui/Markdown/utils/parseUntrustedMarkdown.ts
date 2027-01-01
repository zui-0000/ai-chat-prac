import type {
  BlockNode,
  FootnotesNode,
  InlineNode,
  ListNode,
  MarkdownDocument,
  MarkdownExtension,
} from "@tanstack/markdown";
import { streamingMarkdownExtension } from "@tanstack/markdown/extensions/streaming";
import { parseMarkdown } from "@tanstack/markdown/parser";

import { appendStreamingMark } from "./appendStreamingMark";

// 文の中の画像を代わりの文字に、脚注の印を番号の字に置き換える。
// 画像は描いただけで URL を読みに行くので、URL に会話の中身を載せられると外へ送られてしまう。
// 脚注は決め打ちの id でページの中を飛ぶので、返答が並ぶと飛び先がぶつかる。
const replaceUnsafeInlineNodes = (nodes: InlineNode[]): InlineNode[] =>
  nodes.map((node) => {
    if (node.type === "image") {
      return { type: "text", value: node.alt };
    }
    if (node.type === "footnoteReference") {
      return { type: "text", value: `[${node.number}]` };
    }
    // 拡張の transformInline は、太字やリンクの中の並びまでは渡してこない
    if ("children" in node) {
      return { ...node, children: replaceUnsafeInlineNodes(node.children) };
    }
    return node;
  });

const toNumberedList = (footnotes: FootnotesNode): ListNode => ({
  type: "list",
  ordered: true,
  items: footnotes.items.map((item) => ({ type: "listItem", children: item.children })),
});

// 文書の最後に集まった脚注を、区切りの線と番号付きの箇条書きに置き換える
const replaceFootnotes = (document: MarkdownDocument): MarkdownDocument => ({
  ...document,
  children: document.children.flatMap((node): BlockNode[] =>
    node.type === "footnotes" ? [{ type: "thematicBreak" }, toNumberedList(node)] : [node],
  ),
});

const safeNodesExtension: MarkdownExtension = {
  name: "safe-nodes",
  transformInline: replaceUnsafeInlineNodes,
  transformDocument: replaceFootnotes,
};

const streamingMarkExtension: MarkdownExtension = {
  name: "streaming-mark",
  transformDocument: appendStreamingMark,
};

const extensions = [streamingMarkdownExtension(), safeNodesExtension];

// 返答が流れている途中に使う拡張。
// safeNodesExtension が脚注をふつうの箇条書きに変えるので、その前に印を付ける。
const extensionsWithStreamingMark = [
  streamingMarkdownExtension(),
  streamingMarkExtension,
  safeNodesExtension,
];

// http か https の URL だけを通し、ほかは null にする。
// ライブラリの既定は危ない scheme を消すだけで、scheme の無い URL は通してしまう。
// URL.parse は build.target の古いブラウザに無いので、canParse で確かめてから作る。
const toHttpUrlOrNull = (url: string): string | null => {
  const parsed = URL.canParse(url) ? new URL(url) : null;
  return parsed !== null && (parsed.protocol === "http:" || parsed.protocol === "https:")
    ? parsed.href
    : null;
};

type ParseOptions = { isStreaming?: boolean };

/**
 * AI の返答など、信用できない Markdown を読み取り、そのまま描いてよい文書にする。
 * 画像・脚注・http と https でないリンクは、ここで取り除くか、害の無い形に置き換える。
 * isStreaming が true なら、最後の文のうしろに、返答が流れている印も足す。
 */
export const parseUntrustedMarkdown = (
  source: string,
  { isStreaming = false }: ParseOptions = {},
): MarkdownDocument =>
  parseMarkdown(source, {
    // 書き終わった --- で、返答の頭が設定として読まれて消えないようにする
    frontmatter: false,
    // 流れている途中で見出しの id が変わり続けず、ページのほかの id ともぶつからないようにする
    headingIds: false,
    urlTransform: toHttpUrlOrNull,
    extensions: isStreaming ? extensionsWithStreamingMark : extensions,
  });
