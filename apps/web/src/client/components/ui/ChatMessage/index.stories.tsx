import type { Meta, StoryObj } from "@storybook/react-vite";

import { Markdown } from "#/client/components/ui/Markdown/index.tsx";

import { ChatMessage } from "./index";

const reply = [
  "パスのパラメータは、ルートの `Route.useParams()` で読めます。型はルートのファイルから付くので、手で書く必要はありません。",
  "",
  "```tsx",
  "const { postId } = Route.useParams();",
  "```",
].join("\n");

const shortReply = "読めます。`loader` の引数の `params` に、同じ型が付きます。";

const longReply = [
  "## TanStack Router でルートを足す",
  "",
  "ルートは `src/routes/` にファイルを置くと足せます。ファイルの名前がそのまま URL のパスになります。",
  "",
  "1. `src/routes/posts/$postId.tsx` を作る",
  "2. `createFileRoute` で `Route` を export する",
  "3. 部品の中で `Route.useParams()` を呼ぶ",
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
  "## データを先に読む",
  "",
  "画面を描く前にデータを読むときは、`loader` で TanStack Query のキャッシュに入れておきます。部品では同じ `queryOptions` を `useQuery` に渡すので、読み込みの待ちが画面に出ません。",
  "",
  "| 置き場所 | いつ動くか | すること |",
  "| --- | --- | --- |",
  "| `beforeLoad` | 読む前 | ログインを確かめ、だめなら `redirect` する |",
  "| `loader` | 描く前 | `queryOptions` でキャッシュに入れる |",
  "| 部品 | 描くとき | 同じ `queryOptions` を `useQuery` に渡して読む |",
  "| `pendingComponent` | 読み込みの途中 | 待っているあいだの画面を出す |",
  "| `errorComponent` | 失敗したとき | 何が起きたかと、やり直す方法を出す |",
  "",
  "> 先に読んだデータも、古くなれば TanStack Query が読み直します。",
  "",
  "詳しくは [TanStack Router の文書](https://tanstack.com/router) を見てください。",
].join("\n");

const sentAt = new Date(2026, 11, 7, 6, 8);
const repliedAt = new Date(2026, 11, 7, 6, 9);

const meta = {
  title: "UI/ChatMessage",
  tags: ["autodocs"],
  component: ChatMessage,
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: "var(--size-message-column)" }}>
        <Story />
      </div>
    ),
  ],
  argTypes: {
    role: { control: false },
    children: { control: false },
    sentAt: { control: false },
  },
} satisfies Meta<typeof ChatMessage>;

export default meta;
type Story = StoryObj<typeof ChatMessage>;

export const User: Story = {
  args: {
    role: "user",
    sentAt,
    children: [
      "TanStack Router で、パスのパラメータを型付きで読むにはどうすればいい？",
      "",
      "参考: https://tanstack.com/router/latest/docs/framework/react/guide/path-params#path-params-can-be-used-by-child-routes",
    ].join("\n"),
  },
};

export const Assistant: Story = {
  args: {
    role: "assistant",
    copyText: reply,
    sentAt: repliedAt,
    children: <Markdown>{reply}</Markdown>,
  },
};

export const LongReply: Story = {
  args: {
    role: "assistant",
    copyText: longReply,
    sentAt: repliedAt,
    children: <Markdown>{longReply}</Markdown>,
  },
};

export const Conversation: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-24)" }}>
      <ChatMessage role="user" sentAt={sentAt}>
        TanStack Router で、パスのパラメータを型付きで読むには？
      </ChatMessage>
      <ChatMessage role="assistant" sentAt={repliedAt} copyText={reply}>
        <Markdown>{reply}</Markdown>
      </ChatMessage>
      <ChatMessage role="user" sentAt={new Date(2026, 11, 7, 6, 12)}>
        ありがとう。loader でも同じように読める？
      </ChatMessage>
      <ChatMessage role="assistant" sentAt={new Date(2026, 11, 7, 6, 12)} copyText={shortReply}>
        <Markdown>{shortReply}</Markdown>
      </ChatMessage>
    </div>
  ),
};
