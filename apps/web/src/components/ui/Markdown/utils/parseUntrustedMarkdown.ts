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

// 画像は描いただけで URL を読みに行くので、URL に会話の中身を載せられると外へ送られてしまう。
// 脚注は決め打ちの id でページの中を飛ぶので、返答が並ぶと飛び先がぶつかる。番号の字にする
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

// safeNodesExtension が脚注をふつうの箇条書きに変えるので、その前に印を付ける
const extensionsWithStreamingMark = [
  streamingMarkdownExtension(),
  streamingMarkExtension,
  safeNodesExtension,
];

// ライブラリの既定は危ない scheme を消すだけで、scheme の無い URL は通すので、読めて http か https のものだけにする。
// URL.parse は build.target の古いブラウザに無いので、canParse で確かめてから作る
const toHttpUrlOrNull = (url: string): string | null => {
  const parsed = URL.canParse(url) ? new URL(url) : null;
  return parsed !== null && (parsed.protocol === "http:" || parsed.protocol === "https:")
    ? parsed.href
    : null;
};

type ParseOptions = { isStreaming?: boolean };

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
