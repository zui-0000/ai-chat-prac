import type { Decorator, Meta, StoryObj } from "@storybook/react-vite";
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  Link,
  RouterProvider,
} from "@tanstack/react-router";
import { EllipsisIcon, PencilIcon, Trash2Icon } from "lucide-react";

import { IconButton } from "../IconButton";
import * as Menu from "../Menu";
import * as ChatList from "./index";

const meta = {
  title: "UI/ChatList",
  tags: ["autodocs"],
  component: ChatList.Root,
  args: { "aria-label": "会話", children: null },
  argTypes: { children: { control: false } },
  parameters: { layout: "centered" },
} satisfies Meta<typeof ChatList.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

const withSidebarSize: Decorator = (Story) => (
  <div style={{ inlineSize: "var(--size-sidebar)", blockSize: "24rem" }}>
    <Story />
  </div>
);

const CHAT_NAMES = [
  "週末の旅行の計画",
  "TypeScript の型の質問",
  "1 週間の献立を考える",
  "英語のメールを直す",
  "Kotlin と Spring Boot の始め方",
];

const MANY_CHAT_NAMES = Array.from(
  { length: 40 },
  (_, index) => `${CHAT_NAMES[index % CHAT_NAMES.length]}（${index + 1}）`,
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
  name,
  isCurrent = false,
}: {
  name: string;
  isCurrent?: boolean;
}) => (
  <ChatList.Item>
    <ChatList.Link render={<a href="#chat" aria-current={isCurrent ? "page" : undefined} />}>
      {name}
    </ChatList.Link>
    <ChatAction chatName={name} />
  </ChatList.Item>
);

export const Default: Story = {
  decorators: [withSidebarSize],
  render: (args) => (
    <ChatList.Root aria-label={args["aria-label"]}>
      {CHAT_NAMES.map((name, index) => (
        <ChatItemWithoutRouter key={name} name={name} isCurrent={index === 1} />
      ))}
    </ChatList.Root>
  ),
};

export const Many: Story = {
  decorators: [withSidebarSize],
  render: (args) => (
    <ChatList.Root aria-label={args["aria-label"]}>
      {MANY_CHAT_NAMES.map((name, index) => (
        <ChatItemWithoutRouter key={name} name={name} isCurrent={index === 0} />
      ))}
    </ChatList.Root>
  ),
};

export const LongName: Story = {
  decorators: [withSidebarSize],
  render: (args) => (
    <ChatList.Root aria-label={args["aria-label"]}>
      <ChatItemWithoutRouter name="とても長い会話の名前は、1 行に収まらないので、末尾を切って三点で見せる" />
      <ChatItemWithoutRouter
        name="開いている会話も、長い名前は同じように末尾を切って三点で見せる"
        isCurrent
      />
      <ChatItemWithoutRouter name="短い名前" />
    </ChatList.Root>
  ),
};

export const ActionOpen: Story = {
  decorators: [withSidebarSize],
  render: (args) => (
    <ChatList.Root aria-label={args["aria-label"]}>
      {MANY_CHAT_NAMES.map((name, index) => (
        <ChatList.Item key={name}>
          <ChatList.Link render={<a href="#chat" />}>{name}</ChatList.Link>
          <ChatAction chatName={name} isOpen={index === 2} />
        </ChatList.Item>
      ))}
    </ChatList.Root>
  ),
};

export const Empty: Story = {
  decorators: [withSidebarSize],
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
  decorators: [withSidebarSize, withRouter],
  render: (args) => (
    <ChatList.Root aria-label={args["aria-label"]}>
      <ChatList.Item>
        <ChatList.Link render={<Link to="/" />}>今の URL の会話</ChatList.Link>
        <ChatAction chatName="今の URL の会話" />
      </ChatList.Item>
      <ChatList.Item>
        <ChatList.Link render={<Link to="/about" />}>ほかの URL の会話</ChatList.Link>
        <ChatAction chatName="ほかの URL の会話" />
      </ChatList.Item>
    </ChatList.Root>
  ),
};
