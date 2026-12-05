import type { Meta, StoryObj } from "@storybook/react-vite";

import { Markdown } from "./index";

const meta = {
  title: "UI/Markdown",
  tags: ["autodocs"],
  component: Markdown,
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: "var(--size-message-column)" }}>
        <Story />
      </div>
    ),
  ],
  args: {
    children: [
      "TanStack Router の型付きのパラメータは、`createFileRoute` から読めます。",
      "",
      "- ルートのファイルを置くと、型が作られる",
      "- `useParams` は、そのルートの型で返す",
      "",
      "詳しくは [TanStack Router の文書](https://tanstack.com/router) を見てください。",
    ].join("\n"),
  },
} satisfies Meta<typeof Markdown>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Headings: Story = {
  args: {
    children: [
      "# 見出し 1",
      "本文の段落です。",
      "## 見出し 2",
      "本文の段落です。",
      "### 見出し 3",
      "本文の段落です。",
      "#### 見出し 4",
      "本文の段落です。",
    ].join("\n\n"),
  },
};

export const Lists: Story = {
  args: {
    children: [
      "1. 依存を入れる",
      "2. 開発サーバーを起こす",
      "   - 画面はモックと話す",
      "   - 本物の BE は preview で確かめる",
      "3. 検査を回す",
      "",
      "- [x] 部品を作る",
      "- [ ] ストーリーを書く",
    ].join("\n"),
  },
};

export const Table: Story = {
  args: {
    children: [
      "| ライブラリ | 大きさ（gzip） | 流れている途中の扱い | 依存の数 | 備考 |",
      "| --- | --- | --- | --- | --- |",
      "| TanStack Markdown | 7 KB | 拡張で閉じていない記号を扱う | 0 | Router や Query と同じ TanStack |",
      "| markdown-to-jsx | 28 KB | 閉じていない記号を隠せる | 0 | 長く使われている |",
      "| react-markdown と remark-gfm | 50 KB | なし | 50 近く | unified のプラグインで広げられる |",
      "",
      "| 配色 | 面 |",
      "| --- | --- |",
      "| 明るい | 白に近い |",
      "| 暗い | 黒に近い |",
    ].join("\n"),
  },
};

export const Footnotes: Story = {
  args: {
    children: [
      "TanStack Markdown は依存が無い[^1]。流れている途中の文字も扱える[^2]。",
      "",
      "[^1]: npm の公開の情報で確かめた。",
      "[^2]: streaming の拡張を付けたとき。",
    ].join("\n"),
  },
};

export const Quote: Story = {
  args: {
    children: [
      "> 返答の中の HTML は、そのまま描かない。",
      ">",
      "> 字のまま出す。",
      "",
      "引用のあとの本文です。",
    ].join("\n"),
  },
};

export const Code: Story = {
  args: {
    children: [
      "文の中のコードは `vp run test` のように書きます。",
      "",
      "```ts",
      "export const parseUntrustedMarkdown = (source: string): MarkdownDocument =>",
      "  parseMarkdown(source, { frontmatter: false, headingIds: false, extensions: [streamingMarkdownExtension(), imagesAsAltText] });",
      "```",
    ].join("\n"),
  },
};

export const RawHtml: Story = {
  args: {
    children: [
      '<div onclick="alert(1)">ブロックの HTML</div>',
      "",
      '文の中の <img src="x" onerror="alert(1)"> HTML も字のまま出ます。',
    ].join("\n"),
  },
};

export const Images: Story = {
  args: {
    children: [
      "![会話の中身を載せた URL の画像](https://example.com/leak?q=secret)",
      "",
      "**太字の中の ![画像](https://example.com/b.png) も** 代わりの文字になります。",
    ].join("\n"),
  },
};

export const Streaming: Story = {
  args: {
    children: ["途中まで **太字", "", "- 1 つ目", "- ", "", "```ts", "const answer = 42;"].join(
      "\n",
    ),
  },
};
