import type { Meta, StoryObj } from "@storybook/react-vite";
import { Trash2Icon } from "lucide-react";
import { useState, type ComponentProps } from "react";

import { Button } from "../Button";
import * as AlertDialog from "./index";

type RootArgs = ComponentProps<typeof AlertDialog.Root>;

const ConfirmDelete = ({ description, ...args }: RootArgs & { description: string }) => (
  <AlertDialog.Root {...args}>
    <AlertDialog.Trigger
      render={
        <Button variant="destructive">
          <Trash2Icon />
          会話を消す
        </Button>
      }
    />
    <AlertDialog.Popup>
      <AlertDialog.Title>この会話を消しますか？</AlertDialog.Title>
      <AlertDialog.Description>{description}</AlertDialog.Description>
      <AlertDialog.Actions>
        <AlertDialog.Close render={<Button>やめる</Button>} />
        <AlertDialog.Close
          render={
            <Button variant="destructive">
              <Trash2Icon />
              消す
            </Button>
          }
        />
      </AlertDialog.Actions>
    </AlertDialog.Popup>
  </AlertDialog.Root>
);

const meta = {
  title: "UI/AlertDialog",
  tags: ["autodocs"],
  component: AlertDialog.Root,
  parameters: {
    layout: "centered",
    // 開くと画面全体を覆い、後ろを操作できなくするので、文書のページでは見本ごとに枠の中で描く
    docs: { story: { inline: false, iframeHeight: 400 } },
  },
} satisfies Meta<typeof AlertDialog.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <ConfirmDelete
      {...args}
      description="「旅行の計画」と、その中の発言がすべて消えます。消したあとは戻せません。"
    />
  ),
};

export const Open: Story = {
  args: { defaultOpen: true },
  render: (args) => (
    <ConfirmDelete
      {...args}
      description="「旅行の計画」と、その中の発言がすべて消えます。消したあとは戻せません。"
    />
  ),
};

export const LongText: Story = {
  args: { defaultOpen: true },
  render: (args) => (
    <ConfirmDelete
      {...args}
      description="「来月の旅行で回る場所と、食事のお店の候補をまとめる」と、その中の発言・添えたファイル・作った表がすべて消えます。共有したリンクも開けなくなります。消したあとは戻せません。"
    />
  ),
};

export const Narrow: Story = {
  args: { defaultOpen: true },
  globals: { viewport: { value: "mobile1", isRotated: false } },
  render: (args) => (
    <ConfirmDelete
      {...args}
      description="「旅行の計画」と、その中の発言がすべて消えます。消したあとは戻せません。"
    />
  ),
};

const SessionExpired = (args: RootArgs) => {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button onClick={() => setOpen(true)}>もう一度開く</Button>
      <AlertDialog.Root {...args} open={open} onOpenChange={setOpen}>
        <AlertDialog.Popup>
          <AlertDialog.Title>ログインが切れました</AlertDialog.Title>
          <AlertDialog.Description>
            続けるには、もう一度ログインしてください。
          </AlertDialog.Description>
          <AlertDialog.Actions>
            <AlertDialog.Close render={<Button variant="primary">ログインし直す</Button>} />
          </AlertDialog.Actions>
        </AlertDialog.Popup>
      </AlertDialog.Root>
    </>
  );
};

export const ErrorNotice: Story = {
  name: "Error",
  render: (args) => <SessionExpired {...args} />,
};
