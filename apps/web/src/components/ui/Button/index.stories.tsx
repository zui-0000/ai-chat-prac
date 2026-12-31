import type { Meta, StoryObj } from "@storybook/react-vite";
import { LogInIcon, RotateCwIcon, Trash2Icon } from "lucide-react";

import { Button } from ".";

const meta = {
  title: "UI/Button",
  tags: ["autodocs"],
  component: Button,
  args: {
    children: "保存する",
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Primary: Story = {
  args: {
    variant: "primary",
    children: "ログイン",
  },
};

export const Destructive: Story = {
  args: {
    variant: "destructive",
  },
  argTypes: { children: { control: false } },
  render: (args) => (
    <Button {...args}>
      <Trash2Icon />
      消す
    </Button>
  ),
};

export const WithIcon: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "var(--spacing-8)" }}>
      <Button {...args} variant="primary">
        <LogInIcon />
        ログイン
      </Button>
      <Button {...args}>
        <RotateCwIcon />
        やり直す
      </Button>
    </div>
  ),
};

export const Disabled: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "var(--spacing-8)" }}>
      <Button {...args} variant="primary" disabled>
        ログイン
      </Button>
      <Button {...args} disabled>
        保存する
      </Button>
      <Button {...args} variant="destructive" disabled>
        <Trash2Icon />
        消す
      </Button>
    </div>
  ),
};
