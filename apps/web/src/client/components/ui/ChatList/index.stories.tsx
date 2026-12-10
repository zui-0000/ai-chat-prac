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
  ClockIcon,
  EllipsisIcon,
  MessageSquareIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react";

import { IconButton } from "../IconButton";
import * as Menu from "../Menu";
import * as ChatList from "./index";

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
      borderInlineEnd: "var(--border-width-frame) solid var(--color-frame)",
      backgroundColor: "var(--color-card)",
      color: "var(--color-card-foreground)",
    }}
  >
    <Story />
  </div>
);

type Chat = {
  name: string;
  time: string;
  messageCount: number;
  isResponding?: boolean;
};

const CHATS: Chat[] = [
  { name: "週末の旅行の計画", time: "12分前", messageCount: 4, isResponding: true },
  { name: "TypeScript の型の質問", time: "1時間前", messageCount: 8 },
  { name: "1 週間の献立を考える", time: "昨日", messageCount: 3 },
  { name: "英語のメールを直す", time: "3日前", messageCount: 5 },
  { name: "Kotlin と Spring Boot の始め方", time: "5日前", messageCount: 15 },
];

const MANY_CHATS: Chat[] = Array.from({ length: 40 }, (_, index) => ({
  name: `${CHATS[index % CHATS.length].name}（${index + 1}）`,
  time: index === 0 ? "12分前" : `${index}日前`,
  messageCount: (index % 9) + 1,
}));

const ChatMeta = ({ chat }: { chat: Chat }) => (
  <>
    <span>
      <ClockIcon />
      {chat.time}
    </span>
    {chat.isResponding === true ? (
      <ChatList.Responding>返答中</ChatList.Responding>
    ) : (
      <span>
        <MessageSquareIcon />
        {chat.messageCount} 件
      </span>
    )}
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
        <Menu.Item variant="success">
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
        }}
      />
      <ChatItemWithoutRouter
        chat={{
          name: "開いている会話も、長い名前は同じように末尾を切る",
          time: "1時間前",
          messageCount: 6,
        }}
        isCurrent
      />
      <ChatItemWithoutRouter chat={{ name: "短い名前", time: "昨日", messageCount: 1 }} />
    </ChatList.Root>
  ),
};

export const ActionOpen: Story = {
  decorators: [withSidebar],
  render: (args) => (
    <ChatList.Root aria-label={args["aria-label"]}>
      {MANY_CHATS.map((chat, index) => (
        <ChatList.Item key={chat.name}>
          <ChatList.Link render={<a href="#chat" />} meta={<ChatMeta chat={chat} />}>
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
        <ChatList.Link render={<Link to="/" />} meta={<ChatMeta chat={CHATS[1]} />}>
          今の URL の会話
        </ChatList.Link>
        <ChatAction chatName="今の URL の会話" />
      </ChatList.Item>
      <ChatList.Item>
        <ChatList.Link render={<Link to="/about" />} meta={<ChatMeta chat={CHATS[2]} />}>
          ほかの URL の会話
        </ChatList.Link>
        <ChatAction chatName="ほかの URL の会話" />
      </ChatList.Item>
    </ChatList.Root>
  ),
};
