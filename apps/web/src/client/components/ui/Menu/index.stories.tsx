import type { Decorator, Meta, StoryObj } from "@storybook/react-vite";
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  Link,
  RouterProvider,
} from "@tanstack/react-router";
import {
  EllipsisIcon,
  InfoIcon,
  PencilIcon,
  PinIcon,
  SettingsIcon,
  Trash2Icon,
} from "lucide-react";

import { IconButton } from "../IconButton";
import * as Menu from "./index";

const meta = {
  title: "UI/Menu",
  tags: ["autodocs"],
  component: Menu.Root,
  argTypes: { open: { control: false }, onOpenChange: { control: false } },
  parameters: {
    layout: "centered",
    // 開くと外の操作を止めるので、文書のページでは見本ごとに枠の中で描く。下に開く場所を空けておく
    docs: { story: { inline: false, iframeHeight: 320 } },
  },
} satisfies Meta<typeof Menu.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Menu.Root {...args}>
      <Menu.Trigger
        render={
          <IconButton aria-label="会話の操作">
            <EllipsisIcon />
          </IconButton>
        }
      />
      <Menu.Popup>
        <Menu.Item>
          <PencilIcon />
          名前を変える
        </Menu.Item>
        <Menu.Item>
          <PinIcon />
          ピン留めする
        </Menu.Item>
      </Menu.Popup>
    </Menu.Root>
  ),
};

export const Open: Story = {
  args: { defaultOpen: true },
  render: Default.render,
};

export const Destructive: Story = {
  args: { defaultOpen: true },
  render: (args) => (
    <Menu.Root {...args}>
      <Menu.Trigger
        render={
          <IconButton aria-label="会話の操作">
            <EllipsisIcon />
          </IconButton>
        }
      />
      <Menu.Popup>
        <Menu.Item>
          <PencilIcon />
          名前を変える
        </Menu.Item>
        <Menu.Item>
          <PinIcon />
          ピン留めする
        </Menu.Item>
        <Menu.Separator />
        <Menu.Item variant="destructive">
          <Trash2Icon />
          消す
        </Menu.Item>
      </Menu.Popup>
    </Menu.Root>
  ),
};

export const Disabled: Story = {
  args: { defaultOpen: true },
  render: (args) => (
    <Menu.Root {...args}>
      <Menu.Trigger
        render={
          <IconButton aria-label="会話の操作">
            <EllipsisIcon />
          </IconButton>
        }
      />
      <Menu.Popup>
        <Menu.Item>
          <PencilIcon />
          名前を変える
        </Menu.Item>
        <Menu.Item disabled>
          <PinIcon />
          ピン留めする
        </Menu.Item>
      </Menu.Popup>
    </Menu.Root>
  ),
};

// Link はルーターの中でしか描けないので、この見本だけ、記録を残さないルーターで包む
const withRouter: Decorator = (Story) => (
  <RouterProvider
    router={createRouter({
      routeTree: createRootRoute({ component: Story }),
      history: createMemoryHistory(),
    })}
  />
);

export const LinkItem: Story = {
  args: { defaultOpen: true },
  decorators: [withRouter],
  render: (args) => (
    <Menu.Root {...args}>
      <Menu.Trigger
        render={
          <IconButton aria-label="アプリの操作">
            <EllipsisIcon />
          </IconButton>
        }
      />
      <Menu.Popup>
        <Menu.LinkItem render={<Link to="/about" />}>
          <InfoIcon />
          このアプリについて
        </Menu.LinkItem>
        <Menu.Item>
          <SettingsIcon />
          表示を変える
        </Menu.Item>
      </Menu.Popup>
    </Menu.Root>
  ),
};

export const AtEdge: Story = {
  args: { defaultOpen: true },
  parameters: { layout: "fullscreen" },
  render: (args) => (
    <div
      style={{
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "flex-end",
        blockSize: "100dvh",
        padding: "var(--spacing-8)",
      }}
    >
      <Menu.Root {...args}>
        <Menu.Trigger
          render={
            <IconButton aria-label="会話の操作">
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
    </div>
  ),
};

// はみ出しを隠す箱や、z-index を持つ要素があっても、メニューは #root の外に描くので、切れずに上に出る
export const InScrollContainer: Story = {
  args: { defaultOpen: true },
  render: (args) => (
    <div
      style={{
        inlineSize: "20rem",
        blockSize: "6rem",
        overflow: "auto",
        border: "var(--border-width-frame) solid var(--color-border)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "flex-end", padding: "var(--spacing-8)" }}>
        <Menu.Root {...args}>
          <Menu.Trigger
            render={
              <IconButton aria-label="会話の操作">
                <EllipsisIcon />
              </IconButton>
            }
          />
          <Menu.Popup>
            <Menu.Item>
              <PencilIcon />
              名前を変える
            </Menu.Item>
            <Menu.Item>
              <PinIcon />
              ピン留めする
            </Menu.Item>
          </Menu.Popup>
        </Menu.Root>
      </div>
      <div
        style={{
          position: "relative",
          zIndex: 100,
          blockSize: "20rem",
          backgroundColor: "var(--color-card)",
        }}
      />
    </div>
  ),
};
