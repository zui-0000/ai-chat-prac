import type { Decorator, Meta, StoryObj } from "@storybook/react-vite";
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  Link,
  RouterProvider,
} from "@tanstack/react-router";
import {
  CircleCheckIcon,
  EllipsisIcon,
  MessageSquareIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react";
import { useState } from "react";

import * as ChatList from ".";
import { IconButton } from "../IconButton";
import * as Menu from "../Menu";

const meta = {
  title: "UI/ChatList",
  tags: ["autodocs"],
  component: ChatList.Root,
  args: { "aria-label": "会話", children: null },
  argTypes: { children: { control: false } },
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof ChatList.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

const withSidebar: Decorator = (Story) => (
  <div
    style={{
      inlineSize: "var(--size-sidebar)",
      blockSize: "32rem",
      paddingBlock: "var(--spacing-8)",
      backgroundColor: "var(--color-sidebar)",
      color: "var(--color-foreground)",
    }}
  >
    <Story />
  </div>
);

type Chat = {
  name: string;
  time: string;
  messageCount: number;
  isDone?: boolean;
  // 最後の返答。返答中なら、始めてからの秒だけを持つ
  reply: { respondingSeconds: number } | { startedAt: Date; finishedAt: Date };
};

// 返答にかかった時間だけを決めた、終わった返答
const toFinishedReply = (seconds: number) => ({
  startedAt: new Date(0),
  finishedAt: new Date(seconds * 1000),
});

// 始めてから `seconds` 秒たった、返答中の表示。
// 始めた時刻は描いたときに作る。ファイルを読んだときに作ると、あとで開いた見本ほど時間が進んで出るため
const RespondingFor = ({ seconds }: { seconds: number }) => {
  const [startedAt] = useState(() => new Date(Date.now() - seconds * 1000));
  return <ChatList.Responding startedAt={startedAt} />;
};

const CHATS: Chat[] = [
  { name: "週末の旅行の計画", time: "たった今", messageCount: 8, reply: { respondingSeconds: 17 } },
  { name: "TypeScript の型の質問", time: "1時間前", messageCount: 8, reply: toFinishedReply(42) },
  { name: "1 週間の献立を考える", time: "昨日", messageCount: 3, reply: toFinishedReply(180) },
  { name: "英語のメールを直す", time: "3日前", messageCount: 5, reply: toFinishedReply(28) },
  {
    name: "Solid 2.0 のリアクティビティを調べる",
    time: "5日前",
    messageCount: 15,
    reply: toFinishedReply(120),
  },
];

const DONE_CHAT: Chat = {
  name: "旅行の持ち物リスト",
  time: "先月",
  messageCount: 8,
  isDone: true,
  reply: toFinishedReply(120),
};

const MANY_CHATS: Chat[] = Array.from({ length: 40 }, (_, index) => ({
  name: `${CHATS[index % CHATS.length].name}（${index + 1}）`,
  time: index === 0 ? "12分前" : `${index}日前`,
  messageCount: (index % 9) + 1,
  reply: toFinishedReply((index % 5) * 40 + 20),
}));

const toDuration = (reply: Chat["reply"]) =>
  "respondingSeconds" in reply ? (
    <RespondingFor seconds={reply.respondingSeconds} />
  ) : (
    <ChatList.Duration startedAt={reply.startedAt} finishedAt={reply.finishedAt} />
  );

const ChatMeta = ({ chat }: { chat: Chat }) => (
  <>
    {chat.isDone === true ? (
      <ChatList.Time statusIcon={<CircleCheckIcon />} statusLabel="対応済み">
        {chat.time}
      </ChatList.Time>
    ) : (
      <ChatList.Time>{chat.time}</ChatList.Time>
    )}
    <span>
      <MessageSquareIcon />
      {chat.messageCount} 件
    </span>
  </>
);

const ChatAction = ({ chatName, isOpen = false }: { chatName: string; isOpen?: boolean }) => (
  <ChatList.Action>
    <Menu.Root defaultOpen={isOpen}>
      <Menu.Trigger
        render={
          <IconButton aria-label={`${chatName}の操作`} size="small">
            <EllipsisIcon />
          </IconButton>
        }
      />
      <Menu.Popup>
        <Menu.Item>
          <CircleCheckIcon />
          対応済みにする
        </Menu.Item>
        <Menu.Item>
          <PencilIcon />
          名前を変える
        </Menu.Item>
        <Menu.Separator />
        <Menu.Item variant="destructive">
          <Trash2Icon />
          消す
        </Menu.Item>
      </Menu.Popup>
    </Menu.Root>
  </ChatList.Action>
);

const ChatItemWithoutRouter = ({
  chat,
  isCurrent = false,
}: {
  chat: Chat;
  isCurrent?: boolean;
}) => (
  <ChatList.Item>
    <ChatList.Link
      render={<a href="#chat" aria-current={isCurrent ? "page" : undefined} />}
      duration={toDuration(chat.reply)}
      meta={<ChatMeta chat={chat} />}
    >
      {chat.name}
    </ChatList.Link>
    <ChatAction chatName={chat.name} />
  </ChatList.Item>
);

export const Default: Story = {
  decorators: [withSidebar],
  render: (args) => (
    <ChatList.Root aria-label={args["aria-label"]}>
      {CHATS.map((chat, index) => (
        <ChatItemWithoutRouter key={chat.name} chat={chat} isCurrent={index === 1} />
      ))}
    </ChatList.Root>
  ),
};

export const States: Story = {
  decorators: [withSidebar],
  render: (args) => (
    <ChatList.Root aria-label={args["aria-label"]}>
      <ChatItemWithoutRouter chat={{ ...CHATS[2], name: "ふつうの会話" }} />
      <ChatItemWithoutRouter chat={{ ...CHATS[1], name: "開いている会話" }} isCurrent />
      <ChatItemWithoutRouter chat={{ ...CHATS[0], name: "返答中の会話" }} />
      {/* 開いている行は画面で 1 つだが、返答中との組み合わせを見比べるために 2 つ置く */}
      <ChatItemWithoutRouter chat={{ ...CHATS[0], name: "開いていて返答中の会話" }} isCurrent />
      <ChatItemWithoutRouter chat={{ ...DONE_CHAT, name: "対応済みの会話" }} />
    </ChatList.Root>
  ),
};

export const Many: Story = {
  decorators: [withSidebar],
  render: (args) => (
    <ChatList.Root aria-label={args["aria-label"]}>
      {MANY_CHATS.map((chat, index) => (
        <ChatItemWithoutRouter key={chat.name} chat={chat} isCurrent={index === 0} />
      ))}
    </ChatList.Root>
  ),
};

export const LongName: Story = {
  decorators: [withSidebar],
  render: (args) => (
    <ChatList.Root aria-label={args["aria-label"]}>
      <ChatItemWithoutRouter
        chat={{
          name: "とても長い会話の名前は、1 行に収まらないので末尾を切る",
          time: "12分前",
          messageCount: 2,
          reply: { respondingSeconds: 3905 },
        }}
      />
      <ChatItemWithoutRouter
        chat={{
          name: "開いている会話も、長い名前は同じように末尾を切る",
          time: "1時間前",
          messageCount: 6,
          reply: toFinishedReply(3900),
        }}
        isCurrent
      />
      <ChatItemWithoutRouter
        chat={{ name: "短い名前", time: "昨日", messageCount: 1, reply: toFinishedReply(8) }}
      />
    </ChatList.Root>
  ),
};

export const ActionOpen: Story = {
  decorators: [withSidebar],
  render: (args) => (
    <ChatList.Root aria-label={args["aria-label"]}>
      {MANY_CHATS.map((chat, index) => (
        <ChatList.Item key={chat.name}>
          <ChatList.Link
            render={<a href="#chat" />}
            duration={toDuration(chat.reply)}
            meta={<ChatMeta chat={chat} />}
          >
            {chat.name}
          </ChatList.Link>
          <ChatAction chatName={chat.name} isOpen={index === 2} />
        </ChatList.Item>
      ))}
    </ChatList.Root>
  ),
};

export const Empty: Story = {
  decorators: [withSidebar],
  parameters: { controls: { disable: true } },
  render: () => <ChatList.Empty>新しい会話を始めると、ここに並びます</ChatList.Empty>,
};

// Link はルーターの中でしか描けないので、この見本だけルーターで包む
const withRouter: Decorator = (Story) => (
  <RouterProvider
    router={createRouter({
      routeTree: createRootRoute({ component: Story }),
      history: createMemoryHistory({ initialEntries: ["/"] }),
    })}
  />
);

export const RouterLink: Story = {
  decorators: [withSidebar, withRouter],
  render: (args) => (
    <ChatList.Root aria-label={args["aria-label"]}>
      <ChatList.Item>
        <ChatList.Link
          render={<Link to="/" />}
          duration={toDuration(CHATS[1].reply)}
          meta={<ChatMeta chat={CHATS[1]} />}
        >
          今の URL の会話
        </ChatList.Link>
        <ChatAction chatName="今の URL の会話" />
      </ChatList.Item>
      <ChatList.Item>
        <ChatList.Link
          render={<Link to="/about" />}
          duration={toDuration(CHATS[2].reply)}
          meta={<ChatMeta chat={CHATS[2]} />}
        >
          ほかの URL の会話
        </ChatList.Link>
        <ChatAction chatName="ほかの URL の会話" />
      </ChatList.Item>
    </ChatList.Root>
  ),
};
