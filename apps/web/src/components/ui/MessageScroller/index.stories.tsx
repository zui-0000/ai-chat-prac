import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import { fn } from "storybook/test";

import { ChatMessage } from "~/components/ui/ChatMessage";
import { Markdown } from "~/components/ui/Markdown";
import * as PromptInput from "~/components/ui/PromptInput";

import { MessageScroller } from ".";

type Turn = { question: string; reply: string };

const turns: Turn[] = [
  {
    question: "TanStack Router で、パスのパラメータを型付きで読むには？",
    reply: [
      "パスのパラメータは、ルートの `Route.useParams()` で読めます。型はルートのファイルから付くので、手で書く必要はありません。",
      "",
      "```tsx",
      "const { postId } = Route.useParams();",
      "```",
    ].join("\n"),
  },
  {
    question: "loader でも同じように読める？",
    reply: "読めます。`loader` の引数の `params` に、同じ型が付きます。",
  },
  {
    question: "読み込みの途中に出す画面は、どこで決める？",
    reply: [
      "ルートの `pendingComponent` に渡します。読み込みが短いときにちらつかないよう、出すまでの待ちは `pendingMs` で決められます。",
      "",
      "1. `pendingComponent` に、最終的なレイアウトに近い画面を渡す",
      "2. `pendingMs` で、出すまでの待ちを決める",
      "3. `pendingMinMs` で、出したあとに消すまでの最短を決める",
    ].join("\n"),
  },
  {
    question: "失敗したときの画面は？",
    reply: "`errorComponent` に渡します。引数の `reset` を呼ぶと、読み込みをやり直せます。",
  },
  {
    question: "検索の条件を URL に持たせるには？",
    reply: [
      "`validateSearch` でスキーマを渡すと、`Route.useSearch()` で型付きで読めます。",
      "",
      "```tsx",
      'export const Route = createFileRoute("/posts")({',
      "  validateSearch: v.object({ page: v.optional(v.number(), 1) }),",
      "});",
      "```",
    ].join("\n"),
  },
];

const streamedReply = [
  "## 前の画面に戻ったときのスクロール",
  "",
  "ルーターを作るときに `scrollRestoration: true` を渡すと、戻ったときに前のスクロールの位置へ戻ります。",
  "",
  "1. `createRouter` に `scrollRestoration: true` を渡す",
  "2. スクロール領域が `window` でないときは、`useElementScrollRestoration` でスクロール領域を登録する",
  "3. 同じ URL でも位置を分けたいときは、`getScrollRestorationKey` でキーを決める",
  "",
  "```tsx",
  "const router = createRouter({",
  "  routeTree,",
  "  scrollRestoration: true,",
  "});",
  "```",
  "",
  "画面を移るたびに一番上へ戻したいときは、`resetScroll` を使います。",
].join("\n");

const handleValueChange = fn();
const handleSubmit = fn();
const handleStop = fn();

const toSentAt = (index: number) => new Date(2026, 11, 7, 6, 8 + index * 2);

const renderTurns = (shownTurns: Turn[]) =>
  shownTurns.flatMap((turn, index) => [
    <ChatMessage key={`${index}-question`} role="user" sentAt={toSentAt(index)}>
      {turn.question}
    </ChatMessage>,
    <ChatMessage
      key={`${index}-reply`}
      role="assistant"
      sentAt={toSentAt(index)}
      copyText={turn.reply}
    >
      <Markdown>{turn.reply}</Markdown>
    </ChatMessage>,
  ]);

// 「Show code」に出す使い方の見本。
// 発言は renderTurns で作るので、Storybook に任せると、コピーしても動かないコードになる
const usageCode = `<MessageScroller aria-label="発言" isResponding={false}>
  <ChatMessage role="user" sentAt={sentAt}>
    loader でも同じように読める？
  </ChatMessage>
  <ChatMessage role="assistant" sentAt={repliedAt} copyText={reply}>
    <Markdown>{reply}</Markdown>
  </ChatMessage>
</MessageScroller>`;

const respondingUsageCode = `<MessageScroller aria-label="発言" isResponding={isResponding}>
  <ChatMessage role="user" sentAt={sentAt}>
    前の画面に戻ったときに、スクロールの位置を戻すには？
  </ChatMessage>
  <ChatMessage role="assistant" sentAt={repliedAt} copyText={reply}>
    <Markdown isStreaming={isResponding}>{reply}</Markdown>
  </ChatMessage>
</MessageScroller>`;

const meta = {
  title: "UI/MessageScroller",
  tags: ["autodocs"],
  component: MessageScroller,
  decorators: [
    (Story) => (
      <div style={{ blockSize: "32rem" }}>
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: { source: { code: usageCode } },
  },
  argTypes: {
    children: { control: false },
  },
  args: {
    "aria-label": "発言",
    isResponding: false,
    children: renderTurns(turns),
  },
} satisfies Meta<typeof MessageScroller>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Responding: Story = {
  parameters: {
    docs: { source: { code: respondingUsageCode } },
  },
  argTypes: {
    isResponding: { control: false },
  },
  render: function RenderResponding(args) {
    const [length, setLength] = useState(0);
    const isStreaming = length < streamedReply.length;

    useEffect(() => {
      if (!isStreaming) {
        return;
      }
      const timer = setTimeout(() => setLength((current) => current + 2), 16);
      return () => clearTimeout(timer);
    }, [isStreaming, length]);

    const shownReply = streamedReply.slice(0, length);
    const sentAt = toSentAt(turns.length);

    return (
      <MessageScroller aria-label={args["aria-label"]} isResponding={isStreaming}>
        {renderTurns(turns)}
        <ChatMessage role="user" sentAt={sentAt}>
          前の画面に戻ったときに、スクロールの位置を戻すには？
        </ChatMessage>
        <ChatMessage role="assistant" sentAt={sentAt} copyText={shownReply}>
          <Markdown isStreaming={isStreaming}>{shownReply}</Markdown>
        </ChatMessage>
      </MessageScroller>
    );
  },
};

export const Few: Story = {
  args: {
    children: renderTurns(turns.slice(0, 1)),
  },
};

export const WithPromptInput: Story = {
  decorators: [
    (Story) => (
      <div style={{ display: "flex", flexDirection: "column", blockSize: "100%" }}>
        <div style={{ flex: 1, minBlockSize: 0 }}>
          <Story />
        </div>
        <div
          style={{
            inlineSize: "100%",
            maxInlineSize: "var(--size-message-column)",
            marginInline: "auto",
            padding: "0 var(--spacing-16) var(--spacing-16)",
          }}
        >
          <PromptInput.Root
            value=""
            isResponding={false}
            onValueChange={handleValueChange}
            onSubmit={handleSubmit}
            onStop={handleStop}
          >
            <PromptInput.Textarea aria-label="メッセージ" placeholder="メッセージを書く" />
            <PromptInput.Footer>
              <PromptInput.Submit />
            </PromptInput.Footer>
          </PromptInput.Root>
        </div>
      </div>
    ),
  ],
};
