import type { Decorator, Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

import * as Collapsible from ".";
import * as ChatList from "../ChatList";

const meta = {
  title: "UI/Collapsible",
  tags: ["autodocs"],
  component: Collapsible.Root,
  // defaultOpen は描き始めにしか読まれず、操作しても変わらないので止める。初めの状態はストーリーで分ける
  argTypes: {
    defaultOpen: { control: false },
    open: { control: false },
    onOpenChange: { control: false },
    children: { control: false },
  },
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Collapsible.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

const withSidebar: Decorator = (Story) => (
  <div
    style={{
      inlineSize: "var(--size-sidebar)",
      minBlockSize: "24rem",
      paddingBlock: "var(--spacing-8)",
      backgroundColor: "var(--color-card)",
      color: "var(--color-card-foreground)",
    }}
  >
    <Story />
  </div>
);

const ARCHIVED_CHATS = ["引っ越しの手続きを調べる", "TypeScript の型の質問", "英語のメールを直す"];

const MANY_ARCHIVED_CHATS = Array.from(
  { length: 30 },
  (_, index) => `${ARCHIVED_CHATS[index % ARCHIVED_CHATS.length]}（${index + 1}）`,
);

const ArchivedChatList = ({ names }: { names: string[] }) => (
  <ChatList.Root aria-label="対応済みの会話">
    {names.map((name) => (
      <ChatList.Item key={name}>
        <ChatList.Link render={<a href="#chat" />}>{name}</ChatList.Link>
      </ChatList.Item>
    ))}
  </ChatList.Root>
);

export const Closed: Story = {
  decorators: [withSidebar],
  args: { defaultOpen: false },
  render: (args) => (
    <Collapsible.Root defaultOpen={args.defaultOpen}>
      <Collapsible.Trigger>対応済み（3 件）</Collapsible.Trigger>
      <Collapsible.Panel>
        <ArchivedChatList names={ARCHIVED_CHATS} />
      </Collapsible.Panel>
    </Collapsible.Root>
  ),
};

export const Open: Story = {
  ...Closed,
  args: { defaultOpen: true },
};

export const ManyItems: Story = {
  decorators: [withSidebar],
  args: { defaultOpen: true },
  render: (args) => (
    <Collapsible.Root defaultOpen={args.defaultOpen}>
      <Collapsible.Trigger>対応済み（30 件）</Collapsible.Trigger>
      <Collapsible.Panel>
        <div style={{ blockSize: "16rem" }}>
          <ArchivedChatList names={MANY_ARCHIVED_CHATS} />
        </div>
      </Collapsible.Panel>
    </Collapsible.Root>
  ),
};

const ControlledCollapsible = () => {
  const [isOpen, setIsOpen] = useState(true);
  return (
    <Collapsible.Root open={isOpen} onOpenChange={(isNextOpen) => setIsOpen(isNextOpen)}>
      <Collapsible.Trigger>対応済み（3 件）</Collapsible.Trigger>
      <Collapsible.Panel>
        <ArchivedChatList names={ARCHIVED_CHATS} />
      </Collapsible.Panel>
    </Collapsible.Root>
  );
};

export const Controlled: Story = {
  decorators: [withSidebar],
  parameters: { controls: { disable: true } },
  render: () => <ControlledCollapsible />,
};
