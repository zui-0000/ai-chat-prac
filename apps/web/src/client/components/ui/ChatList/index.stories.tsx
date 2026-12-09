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
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof ChatList.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

const withSidebar: Decorator = (Story) => (
  <div
    style={{
      inlineSize: "var(--size-sidebar)",
      blockSize: "32rem",
      padding: "var(--spacing-8)",
      borderInlineEnd: "var(--border-width-frame) solid var(--color-frame)",
      backgroundColor: "var(--color-card)",
      color: "var(--color-card-foreground)",
    }}
  >
    <Story />
  </div>
);

const CHAT_GROUPS = [
  { label: "今日", names: ["週末の旅行の計画", "TypeScript の型の質問"] },
  { label: "昨日", names: ["1 週間の献立を考える"] },
  { label: "7 日以内", names: ["英語のメールを直す", "Kotlin と Spring Boot の始め方"] },
];

const CHAT_NAMES = CHAT_GROUPS.flatMap((group) => group.names);

const MANY_CHAT_GROUPS = [
  { label: "今日", length: 3 },
  { label: "昨日", length: 5 },
  { label: "7 日以内", length: 12 },
  { label: "30 日以内", length: 20 },
].map((group, groupIndex) => ({
  label: group.label,
  names: Array.from(
    { length: group.length },
    (_, index) =>
      `${CHAT_NAMES[(groupIndex + index) % CHAT_NAMES.length]}（${group.label}・${index + 1}）`,
  ),
}));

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
  decorators: [withSidebar],
  render: (args) => (
    <ChatList.Root aria-label={args["aria-label"]}>
      {CHAT_GROUPS.map((group, groupIndex) => (
        <ChatList.Group key={group.label} label={group.label}>
          {group.names.map((name, index) => (
            <ChatItemWithoutRouter
              key={name}
              name={name}
              isCurrent={groupIndex === 0 && index === 1}
            />
          ))}
        </ChatList.Group>
      ))}
    </ChatList.Root>
  ),
};

export const Many: Story = {
  decorators: [withSidebar],
  render: (args) => (
    <ChatList.Root aria-label={args["aria-label"]}>
      {MANY_CHAT_GROUPS.map((group, groupIndex) => (
        <ChatList.Group key={group.label} label={group.label}>
          {group.names.map((name, index) => (
            <ChatItemWithoutRouter
              key={name}
              name={name}
              isCurrent={groupIndex === 0 && index === 0}
            />
          ))}
        </ChatList.Group>
      ))}
    </ChatList.Root>
  ),
};

export const LongName: Story = {
  decorators: [withSidebar],
  render: (args) => (
    <ChatList.Root aria-label={args["aria-label"]}>
      <ChatList.Group label="今日">
        <ChatItemWithoutRouter name="とても長い会話の名前は、1 行に収まらないので、末尾を切って三点で見せる" />
        <ChatItemWithoutRouter
          name="開いている会話も、長い名前は同じように末尾を切って三点で見せる"
          isCurrent
        />
        <ChatItemWithoutRouter name="短い名前" />
      </ChatList.Group>
    </ChatList.Root>
  ),
};

export const ActionOpen: Story = {
  decorators: [withSidebar],
  render: (args) => (
    <ChatList.Root aria-label={args["aria-label"]}>
      {MANY_CHAT_GROUPS.map((group, groupIndex) => (
        <ChatList.Group key={group.label} label={group.label}>
          {group.names.map((name, index) => (
            <ChatList.Item key={name}>
              <ChatList.Link render={<a href="#chat" />}>{name}</ChatList.Link>
              <ChatAction chatName={name} isOpen={groupIndex === 1 && index === 0} />
            </ChatList.Item>
          ))}
        </ChatList.Group>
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
      <ChatList.Group label="今日">
        <ChatList.Item>
          <ChatList.Link render={<Link to="/" />}>今の URL の会話</ChatList.Link>
          <ChatAction chatName="今の URL の会話" />
        </ChatList.Item>
        <ChatList.Item>
          <ChatList.Link render={<Link to="/about" />}>ほかの URL の会話</ChatList.Link>
          <ChatAction chatName="ほかの URL の会話" />
        </ChatList.Item>
      </ChatList.Group>
    </ChatList.Root>
  ),
};
