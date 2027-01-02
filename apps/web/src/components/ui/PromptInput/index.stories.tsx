import type { Meta, StoryObj } from "@storybook/react-vite";
import { PaperclipIcon } from "lucide-react";
import type { ComponentProps } from "react";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";

import { ChatMessage } from "~/components/ui/ChatMessage";
import { IconButton } from "~/components/ui/IconButton";

import * as PromptInput from ".";

import styles from "./index.stories.module.css";

const typingText = "TanStack Router で、パスのパラメータを型付きで読むにはどうすればいい？";

const longText = [
  "TanStack Router でルートを足したい。次のことを教えてほしい。",
  "",
  "1. ファイルの置き場所と名前の付け方",
  "2. パスのパラメータを型付きで読む方法",
  "3. 画面を描く前にデータを読む方法",
  "4. 読み込みの途中に出す画面",
  "5. 失敗したときに出す画面",
  "6. ログインしていないときに移す方法",
  "7. 検索の条件を URL に持たせる方法",
  "8. 前の画面に戻ったときのスクロールの位置",
  "9. ルートごとのテストの書き方",
].join("\n");

const meta = {
  title: "UI/PromptInput",
  tags: ["autodocs"],
  component: PromptInput.Root,
  subcomponents: {
    "PromptInput.Header": PromptInput.Header,
    "PromptInput.Textarea": PromptInput.Textarea,
    "PromptInput.Footer": PromptInput.Footer,
    "PromptInput.Tools": PromptInput.Tools,
    "PromptInput.Submit": PromptInput.Submit,
  },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: "var(--size-message-column)" }}>
        <Story />
      </div>
    ),
  ],
  args: {
    value: "",
    isResponding: false,
    onValueChange: fn(),
    onSubmit: fn(),
    onStop: fn(),
    children: (
      <>
        <PromptInput.Textarea aria-label="メッセージ" placeholder="メッセージを書く" />
        <PromptInput.Footer>
          <PromptInput.Submit />
        </PromptInput.Footer>
      </>
    ),
  },
  argTypes: { children: { control: false } },
  render: function RenderControlled(args) {
    const [, updateArgs] = useArgs<ComponentProps<typeof PromptInput.Root>>();
    return (
      <PromptInput.Root
        {...args}
        onValueChange={(value) => {
          args.onValueChange(value);
          updateArgs({ value });
        }}
        onSubmit={() => {
          args.onSubmit();
          updateArgs({ value: "", isResponding: true });
        }}
        onStop={() => {
          args.onStop();
          updateArgs({ isResponding: false });
        }}
      />
    );
  },
} satisfies Meta<typeof PromptInput.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Typing: Story = {
  args: { value: typingText },
};

export const Responding: Story = {
  args: { isResponding: true },
};

export const LongText: Story = {
  args: { value: longText },
};

export const WithAllParts: Story = {
  args: {
    value: typingText,
    children: (
      <>
        {/* TODO: ここに入れる部品（返信先の引用・付けたファイル・モデルの選択）がまだ無いので、枠だけを置く */}
        <PromptInput.Header>
          <div className={styles.placeholder}>返信先の引用</div>
          <div className={styles.placeholder}>付けたファイル</div>
        </PromptInput.Header>
        <PromptInput.Textarea aria-label="メッセージ" placeholder="メッセージを書く" />
        <PromptInput.Footer>
          <PromptInput.Tools>
            <IconButton aria-label="ファイルを付ける">
              <PaperclipIcon />
            </IconButton>
          </PromptInput.Tools>
          <div className={styles.placeholder}>モデルの選択</div>
          <PromptInput.Submit />
        </PromptInput.Footer>
      </>
    ),
  },
};

const sentAt = new Date(2026, 11, 7, 6, 8);
const repliedAt = new Date(2026, 11, 7, 6, 9);

export const OverMessages: Story = {
  decorators: [
    (Story) => (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "var(--spacing-24)",
          blockSize: "28rem",
          overflowY: "auto",
          paddingInline: "var(--spacing-16)",
        }}
      >
        <ChatMessage role="user" sentAt={sentAt}>
          {typingText}
        </ChatMessage>
        <ChatMessage role="assistant" sentAt={repliedAt} copyText={longText}>
          {longText}
        </ChatMessage>
        <ChatMessage role="user" sentAt={sentAt}>
          ありがとう。loader でも同じように読める？
        </ChatMessage>
        <ChatMessage role="assistant" sentAt={repliedAt} copyText={longText}>
          {longText}
        </ChatMessage>
        <div
          style={{
            position: "sticky",
            insetBlockEnd: 0,
            paddingBlockEnd: "var(--spacing-16)",
          }}
        >
          <Story />
        </div>
      </div>
    ),
  ],
};
