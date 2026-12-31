import type { Decorator, Meta, StoryObj } from "@storybook/react-vite";
import { Trash2Icon } from "lucide-react";
import { useEffect } from "react";

import { useToast } from "~/hooks/useToast";
import type { ToastOptions } from "~/hooks/utils/toToastOptions";

import * as Toast from ".";
import * as AlertDialog from "../AlertDialog";
import { Button } from "../Button";

const withViewportBeforeStory: Decorator = (Story, { args }) => (
  <Toast.Provider {...args}>
    <Toast.Viewport />
    <Story />
  </Toast.Provider>
);

const meta = {
  title: "UI/Toast",
  tags: ["autodocs"],
  component: Toast.Provider,
  argTypes: { children: { control: false }, toastManager: { control: false } },
  decorators: [withViewportBeforeStory],
  parameters: {
    layout: "centered",
    // 画面の右上に出すので、文書のページでは見本ごとに枠の中で描く
    docs: { story: { inline: false, iframeHeight: 360 } },
    a11y: {
      config: {
        rules: [
          // 割り込んで読むトーストは、別の見えない要素が読み上げるので、二重に読まれないよう、Base UI がフォーカスが入るまで aria-hidden にする。
          // フォーカスが入ると外れるので、この検査からだけ外す。rules は全体の設定を置き換えるので、全体で外している要素も書く
          {
            id: "aria-hidden-focus",
            selector:
              '[aria-hidden="true"]:not([data-base-ui-focus-guard]):not([role="alertdialog"])',
          },
        ],
      },
    },
  },
} satisfies Meta<typeof Toast.Provider>;

export default meta;
type Story = StoryObj<typeof meta>;

type NotifyProps = {
  toastsOnMount: ToastOptions[];
};

const Notify = ({ toastsOnMount }: NotifyProps) => {
  const { add } = useToast();

  useEffect(() => {
    toastsOnMount.forEach((toast) => add(toast));
  }, [add, toastsOnMount]);

  const addAsNew = ({ id: _id, ...toast }: ToastOptions) => add(toast);

  return <Button onClick={() => toastsOnMount.forEach(addAsNew)}>知らせる</Button>;
};

const DEFAULT_TOASTS: ToastOptions[] = [
  {
    id: "default",
    title: "会話を書き出しました",
    description: "ダウンロードのフォルダを開いて、確かめてください。",
  },
];

export const Default: Story = {
  render: () => <Notify toastsOnMount={DEFAULT_TOASTS} />,
};

const WITHOUT_DESCRIPTION_TOASTS: ToastOptions[] = [
  {
    id: "without-description",
    title: "「旅行の計画」を対応済みにしました",
    action: { label: "元に戻す", onClick: () => {} },
  },
];

export const WithoutDescription: Story = {
  render: () => <Notify toastsOnMount={WITHOUT_DESCRIPTION_TOASTS} />,
};

const ERROR_TOASTS: ToastOptions[] = [
  {
    id: "error",
    type: "error",
    title: "送信できませんでした",
    description: "通信が切れました。つながってから、もう一度送信してください。",
  },
];

export const ErrorState: Story = {
  name: "Error",
  render: () => <Notify toastsOnMount={ERROR_TOASTS} />,
};

const ACTION_TOASTS: ToastOptions[] = [
  {
    id: "action",
    type: "error",
    title: "返答を受け取れませんでした",
    description: "通信が切れました。つながってから、やり直してください。",
    action: { label: "やり直す", onClick: () => {} },
  },
];

export const WithAction: Story = {
  render: () => <Notify toastsOnMount={ACTION_TOASTS} />,
};

const LONG_TEXT_TOASTS: ToastOptions[] = [
  {
    id: "long-text",
    type: "error",
    title: "「来月の旅行の計画と、持っていくものの一覧」を保存できませんでした",
    description:
      "保存できる会話の数の上限に達しています。使わなくなった会話を消してから、もう一度保存してください。https://example.com/help/conversations/limit",
  },
];

export const LongText: Story = {
  render: () => <Notify toastsOnMount={LONG_TEXT_TOASTS} />,
};

const STACK_TOASTS: ToastOptions[] = [
  { id: "stack-1", title: "会話の名前を変えました" },
  { id: "stack-2", title: "会話をピン留めしました" },
  {
    id: "stack-3",
    type: "error",
    title: "送信できませんでした",
    description: "通信が切れました。つながってから、もう一度送信してください。",
  },
];

export const Stack: Story = {
  render: () => <Notify toastsOnMount={STACK_TOASTS} />,
};

const OVER_DIALOG_TOASTS: ToastOptions[] = [
  {
    id: "over-dialog",
    type: "error",
    title: "消せませんでした",
    description: "通信が切れました。つながってから、もう一度消してください。",
  },
];

export const OverDialog: Story = {
  render: () => (
    <>
      <Notify toastsOnMount={OVER_DIALOG_TOASTS} />
      <AlertDialog.Root defaultOpen>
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
    </>
  ),
};

export const Narrow: Story = {
  globals: { viewport: { value: "mobile1", isRotated: false } },
  render: () => <Notify toastsOnMount={ERROR_TOASTS} />,
};
