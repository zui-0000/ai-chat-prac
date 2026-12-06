import { Toggle } from "@base-ui/react/toggle";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { BoldIcon, CopyIcon, PencilIcon, SendIcon, Trash2Icon, WrapTextIcon } from "lucide-react";

import { IconButton } from "./index";

const meta = {
  title: "UI/IconButton",
  tags: ["autodocs"],
  component: IconButton,
  args: {
    "aria-label": "コピーする",
    children: <CopyIcon />,
  },
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Primary: Story = {
  args: {
    variant: "primary",
    "aria-label": "送る",
    children: <SendIcon />,
  },
};

// 主な操作は 1 つの領域に 1 つだけなので、並べる見本では種類を替えさせない
export const Group: Story = {
  args: { variant: "default" },
  argTypes: { variant: { control: false } },
  render: (args) => (
    <div style={{ display: "flex", gap: "var(--spacing-4)" }}>
      <IconButton {...args} aria-label="コピーする">
        <CopyIcon />
      </IconButton>
      <IconButton {...args} aria-label="編集する">
        <PencilIcon />
      </IconButton>
      <IconButton {...args} aria-label="消す">
        <Trash2Icon />
      </IconButton>
    </div>
  ),
};

// 小さいのは控えめな操作だけなので、種類を替えさせない。押せる範囲は 44px あるので、重ならないように --spacing-12 あける
export const Small: Story = {
  args: { variant: "default", size: "small" },
  argTypes: { variant: { control: false }, size: { control: false } },
  render: (args) => (
    <div style={{ display: "flex", gap: "var(--spacing-12)" }}>
      <IconButton {...args} aria-label="コピーする">
        <CopyIcon />
      </IconButton>
      <IconButton {...args} aria-label="編集する">
        <PencilIcon />
      </IconButton>
    </div>
  ),
};

// Group と同じく、並べる見本なので種類を替えさせない
export const Disabled: Story = {
  argTypes: { variant: { control: false } },
  render: (args) => (
    <div style={{ display: "flex", gap: "var(--spacing-4)" }}>
      <IconButton {...args} variant="primary" aria-label="送る" disabled>
        <SendIcon />
      </IconButton>
      <IconButton {...args} variant="default" aria-label="コピーする" disabled>
        <CopyIcon />
      </IconButton>
    </div>
  ),
};

export const Pressed: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: "flex", gap: "var(--spacing-4)" }}>
      <Toggle
        render={
          <IconButton aria-label="行を折り返す">
            <WrapTextIcon />
          </IconButton>
        }
      />
      <Toggle
        defaultPressed
        render={
          <IconButton aria-label="太字にする">
            <BoldIcon />
          </IconButton>
        }
      />
    </div>
  ),
};
