import type { Meta, StoryObj } from "@storybook/react-vite";
import { Trash2Icon } from "lucide-react";
import { useState } from "react";

import * as AlertDialog from ".";
import { Button } from "../Button";

const meta = {
  title: "UI/AlertDialog",
  tags: ["autodocs"],
  component: AlertDialog.Root,
  argTypes: { open: { control: false }, onOpenChange: { control: false } },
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
        <AlertDialog.Description>
          「旅行の計画」と、その中の発言がすべて消えます。消したあとは戻せません。
        </AlertDialog.Description>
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
  ),
};

export const Open: Story = {
  args: { defaultOpen: true },
  render: (args) => (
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
        <AlertDialog.Description>
          「旅行の計画」と、その中の発言がすべて消えます。消したあとは戻せません。
        </AlertDialog.Description>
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
  ),
};

export const LongText: Story = {
  args: { defaultOpen: true },
  render: (args) => (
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
        <AlertDialog.Description>
          「来月の旅行で回る場所と、食事のお店の候補をまとめる」と、その中の発言・添えたファイル・作った表がすべて消えます。共有したリンクも開けなくなります。消したあとは戻せません。
        </AlertDialog.Description>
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
  ),
};

const BACKGROUND_LINES = [
  "来週の打ち合わせまでに、資料の目次を決めておきたい。",
  "目次は、背景・課題・案・費用・進め方の順がよさそうです。",
  "費用の節には、今年と来年の見積もりを並べてください。",
  "進め方には、月ごとの区切りと、決める人を書いておきます。",
  "最後に、決めてほしいことを 3 つにまとめましょう。",
  "表紙には、日付と、資料の版を入れておきます。",
];

// はみ出しを隠す要素や、z-index を持つ要素があっても、ダイアログは #root の外に描くので、切れずに上に出る。後ろが覆いでどれだけ薄まるかも見る
export const InScrollContainer: Story = {
  args: { defaultOpen: true },
  render: (args) => (
    <div
      style={{
        inlineSize: "36rem",
        blockSize: "16rem",
        overflow: "auto",
        border: "var(--border-width-frame) solid var(--color-border)",
      }}
    >
      <div
        style={{
          position: "sticky",
          insetBlockStart: 0,
          zIndex: 100,
          padding: "var(--spacing-12) var(--spacing-16)",
          backgroundColor: "var(--color-card)",
          borderBlockEnd: "var(--border-width-frame) solid var(--color-border)",
        }}
      >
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
            <AlertDialog.Description>
              「資料の目次」と、その中の発言がすべて消えます。消したあとは戻せません。
            </AlertDialog.Description>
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
      </div>
      <div style={{ padding: "var(--spacing-16)" }}>
        {BACKGROUND_LINES.map((line) => (
          <p key={line} style={{ marginBlockEnd: "var(--spacing-16)" }}>
            {line}
          </p>
        ))}
      </div>
    </div>
  ),
};

export const Narrow: Story = {
  args: { defaultOpen: true },
  globals: { viewport: { value: "mobile1", isRotated: false } },
  render: (args) => (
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
        <AlertDialog.Description>
          「旅行の計画」と、その中の発言がすべて消えます。消したあとは戻せません。
        </AlertDialog.Description>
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
  ),
};

export const ErrorNotice: Story = {
  name: "Error",
  render: function Render(args) {
    const [isOpen, setIsOpen] = useState(true);
    return (
      <>
        <Button onClick={() => setIsOpen(true)}>もう一度開く</Button>
        <AlertDialog.Root
          {...args}
          open={isOpen}
          onOpenChange={(isNextOpen) => setIsOpen(isNextOpen)}
        >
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
  },
};
