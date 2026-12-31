import type { Meta, StoryObj } from "@storybook/react-vite";

import { Markdown } from ".";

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
      "## パスのパラメータを型付きで読む",
      "",
      "TanStack Router では、ルートのファイルを置くと、パスのパラメータに **型が付きます**。手で型を書く必要はありません。",
      "",
      "1. `src/routes/posts/$postId.tsx` を作る",
      "2. 部品の中で `Route.useParams()` を呼ぶ",
      "",
      "```tsx",
      'export const Route = createFileRoute("/posts/$postId")({',
      "  component: PostPage,",
      "});",
      "",
      "const PostPage = () => {",
      "  const { postId } = Route.useParams();",
      "  return <h1>{postId}</h1>;",
      "};",
      "```",
      "",
      "> パスにないパラメータを読もうとすると、型エラーになります。",
      "",
      "詳しくは [TanStack Router の文書](https://tanstack.com/router) を見てください。",
    ].join("\n"),
  },
} satisfies Meta<typeof Markdown>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** 見出しは 1 段ずつ下げて出す。画面の h1 を、返答のたびに増やさないため。`#` は h2、`##` は h3 になる。`#####` と `######` はどちらも h6 になり、同じ見た目になる */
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
      "##### 見出し 5",
      "本文の段落です。",
      "###### 見出し 6",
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

/** リンクは文と同じ色で出し、いつも下線を引く。押すと新しいタブで開く。長い URL は列の幅で折り返す。`javascript:` のリンクはリンクにしない */
export const Links: Story = {
  args: {
    children: [
      "文の中のリンクは [TanStack Router の文書](https://tanstack.com/router) のように出ます。",
      "",
      "- [TanStack Query](https://tanstack.com/query)",
      "- [TanStack Router](https://tanstack.com/router)",
      "",
      "コードを書いたリンクは [`vp run test`](https://viteplus.dev/guide/) や [**`vp check`**](https://viteplus.dev/guide/) のように出ます。",
      "",
      "URL をそのまま字にしたリンク: [https://example.com/docs/guide/very/long/path/to/the/page?query=value&another=value](https://example.com/docs/guide/very/long/path/to/the/page?query=value&another=value)",
      "",
      "[スクリプトを動かすリンク](javascript:alert(1))",
    ].join("\n"),
  },
};

/** 脚注は、ページの中を飛ぶリンクにせず、本文の `[1]` の印と、終わりの番号の箇条書きで出す。返答が並んでも、飛び先がぶつからない */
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
      "> `<div>` のようなタグも、字のまま出す。",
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
      "",
      "名前を付けたコードブロックは、帯に言語の代わりに名前を出します。",
      "",
      '```ts title="vite.config.ts"',
      'import { defineConfig } from "vite-plus";',
      "",
      "export default defineConfig({});",
      "```",
    ].join("\n"),
  },
};

/** 返答の中の HTML は、要素にせず字のまま出す。`onclick` や `onerror` を書かれても動かない */
export const RawHtml: Story = {
  args: {
    children: [
      '<div onclick="alert(1)">ブロックの HTML</div>',
      "",
      '文の中の <img src="x" onerror="alert(1)"> HTML も字のまま出ます。',
    ].join("\n"),
  },
};

/** 画像は読み込まず、代わりの文字だけを出す。画像の URL に会話の中身を載せられると、描いただけで外へ送られてしまうため。太字の中のように入れ子になった画像も字にする */
export const Images: Story = {
  args: {
    children: [
      "![会話の中身を載せた URL の画像](https://example.com/leak?q=secret)",
      "",
      "**太字の中の ![画像](https://example.com/b.png) も** 代わりの文字になります。",
    ].join("\n"),
  },
};

/** 流れている途中の返答。最後にできた、中身の無い箇条書きの項目・見出し・引用は出さない。黒丸や引用の線だけがちらつかないようにするため。閉じていない `**` などの記号は、閉じるまで字のまま見える。最後の文のうしろに、返答が流れている印を出す */
export const Streaming: Story = {
  args: {
    isStreaming: true,
    children: ["途中まで **太字", "", "- 1 つ目", "- "].join("\n"),
  },
};

/** コードブロックを書いている途中の返答。返答が流れている印は文のうしろに付けるものなので、コードブロックで終わっている間は出さない */
export const StreamingCode: Story = {
  args: {
    isStreaming: true,
    children: [
      "ルートのファイルは、次のように書きます。",
      "",
      "```tsx",
      "export const Route =",
    ].join("\n"),
  },
};
