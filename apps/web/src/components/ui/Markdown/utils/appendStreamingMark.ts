import type {
  BlockNode,
  InlineComponentNode,
  InlineNode,
  ListItemNode,
  MarkdownDocument,
  TableCellNode,
} from "@tanstack/markdown";

export const STREAMING_MARK_TAG_NAME = "streaming-mark";

const STREAMING_MARK: InlineComponentNode = {
  type: "inlineComponent",
  name: STREAMING_MARK_TAG_NAME,
  tagName: STREAMING_MARK_TAG_NAME,
  attributes: {},
  children: [],
};

const appendToInlineNodes = <T extends { children: InlineNode[] }>(node: T): T => ({
  ...node,
  children: [...node.children, STREAMING_MARK],
});

const replaceLast = <T>(
  items: T[],
  isTarget: (item: T) => boolean,
  toNext: (last: T) => T,
): T[] => {
  const lastIndex = items.findLastIndex(isTarget);
  return items.map((item, index) => (index === lastIndex ? toNext(item) : item));
};

const isWrittenItem = (item: ListItemNode): boolean => item.children.some(isWrittenBlock);

const isWrittenBlock = (node: BlockNode): boolean => {
  switch (node.type) {
    case "list":
      return node.items.some(isWrittenItem);
    case "blockquote":
      return node.children.some(isWrittenBlock);
    default:
      return true;
  }
};

const isWrittenCell = (cell: TableCellNode): boolean => cell.children.length > 0;

const isWrittenRow = (cells: TableCellNode[]): boolean => cells.some(isWrittenCell);

const appendToRow = (cells: TableCellNode[]): TableCellNode[] =>
  replaceLast(cells, isWrittenCell, appendToInlineNodes);

const appendToBlock = (node: BlockNode): BlockNode => {
  switch (node.type) {
    case "paragraph":
    case "heading":
      return appendToInlineNodes(node);
    case "list":
      return {
        ...node,
        items: replaceLast(node.items, isWrittenItem, (item) => ({
          ...item,
          children: replaceLast(item.children, isWrittenBlock, appendToBlock),
        })),
      };
    case "blockquote":
      return { ...node, children: replaceLast(node.children, isWrittenBlock, appendToBlock) };
    // TanStack Markdown は、書きかけの行の足りないセルを空のセルで埋める。書き始めたばかりの行は、全部が空になる
    case "table":
      return node.rows.some(isWrittenRow)
        ? { ...node, rows: replaceLast(node.rows, isWrittenRow, appendToRow) }
        : { ...node, header: appendToRow(node.header) };
    default:
      return node;
  }
};

// TanStack Markdown は、脚注を書いた場所に関係なく、文書の最後に集める
const isWrittenBody = (node: BlockNode): boolean =>
  node.type !== "footnotes" && isWrittenBlock(node);

export const appendStreamingMark = (document: MarkdownDocument): MarkdownDocument => ({
  ...document,
  children: replaceLast(document.children, isWrittenBody, appendToBlock),
});
