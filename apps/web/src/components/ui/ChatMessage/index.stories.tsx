import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";

import { Markdown } from "~/components/ui/Markdown";

import { ChatMessage } from ".";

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

// 置く場所だけを見せる枠
// TODO: ここに入れる部品（付けたファイル・送れなかった理由や返答が途中で切れたことの知らせ）がまだ無いので、代わりに置く
const renderPlaceholder = (label: string): ReactNode => (
  <div
    style={{
      padding: "var(--spacing-8) var(--spacing-12)",
      border: "var(--border-width-frame) dashed var(--color-frame)",
      borderRadius: "var(--border-radius-8)",
      fontSize: "var(--font-size-14)",
    }}
  >
    {label}
  </div>
);

// 「Show code」に出す使い方の見本。
// 返答の文と仮の枠はこのファイルの変数と関数で作るので、Storybook に任せると、コピーしても動かないコードになる
const assistantUsageCode = `<ChatMessage role="assistant" sentAt={repliedAt} copyText={reply}>
  <Markdown>{reply}</Markdown>
</ChatMessage>`;

const attachmentsUsageCode = `<ChatMessage role="user" sentAt={sentAt} attachments={attachments}>
  この 2 つのルートの書き方で、違うところはどこ？
</ChatMessage>`;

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
    attachments: { control: false },
    notice: { control: false },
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

export const ShortUser: Story = {
  args: { role: "user", sentAt, children: "ありがとう" },
};

export const Assistant: Story = {
  parameters: { docs: { source: { code: assistantUsageCode } } },
  args: {
    role: "assistant",
    copyText: reply,
    sentAt: repliedAt,
    children: <Markdown>{reply}</Markdown>,
  },
};

export const LongReply: Story = {
  parameters: { docs: { source: { code: assistantUsageCode } } },
  args: {
    role: "assistant",
    copyText: longReply,
    sentAt: repliedAt,
    children: <Markdown>{longReply}</Markdown>,
  },
};

export const WithAttachments: Story = {
  parameters: { docs: { source: { code: attachmentsUsageCode } } },
  args: {
    role: "user",
    sentAt,
    attachments: (
      <>
        {renderPlaceholder("付けたファイル 1")}
        {renderPlaceholder("付けたファイル 2")}
      </>
    ),
    children: "この 2 つのルートの書き方で、違うところはどこ？",
  },
};

export const WithNotice: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-24)" }}>
      <ChatMessage
        role="user"
        sentAt={sentAt}
        notice={renderPlaceholder("送れなかったときの知らせ")}
      >
        ありがとう
      </ChatMessage>
      <ChatMessage
        role="assistant"
        sentAt={repliedAt}
        copyText={shortReply}
        notice={renderPlaceholder("返答が途中で切れたときの知らせ")}
      >
        <Markdown>{shortReply}</Markdown>
      </ChatMessage>
    </div>
  ),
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
