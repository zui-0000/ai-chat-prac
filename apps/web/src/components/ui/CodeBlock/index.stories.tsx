import type { Meta, StoryObj } from "@storybook/react-vite";

import { CodeBlock } from ".";

const meta = {
  title: "UI/CodeBlock",
  tags: ["autodocs"],
  component: CodeBlock,
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: "var(--size-message-column)" }}>
        <Story />
      </div>
    ),
  ],
  args: {
    language: "tsx",
    code: [
      'import { createFileRoute } from "@tanstack/react-router";',
      "",
      "// パスのパラメータには型が付く",
      'export const Route = createFileRoute("/posts/$postId")({',
      "  component: PostPage,",
      "});",
      "",
      "const PostPage = () => {",
      "  const { postId } = Route.useParams();",
      '  return <h1 className="title">{postId}</h1>;',
      "};",
    ].join("\n"),
  },
} satisfies Meta<typeof CodeBlock>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Shell: Story = {
  args: {
    language: "bash",
    code: ["# 依存を入れて、開発サーバーを起動する", "vp install", "vp run dev --port 5173"].join(
      "\n",
    ),
  },
};

export const Diff: Story = {
  args: {
    language: "diff",
    code: [
      "@@ -1,3 +1,3 @@",
      ' import { Markdown } from "./Markdown";',
      '-const theme = "light";',
      '+const theme = "dark";',
    ].join("\n"),
  },
};

export const Css: Story = {
  args: {
    language: "css",
    code: [".message {", "  --gap: 12px;", "  margin-block-start: var(--gap);", "}"].join("\n"),
  },
};

export const NoLanguage: Story = {
  args: {
    language: undefined,
    code: ["ai-chat-prac/", "├── apps/server", "├── apps/web", "└── packages/contract"].join("\n"),
  },
};

export const WithTitle: Story = {
  args: {
    language: "ts",
    title: "vite.config.ts",
    code: [
      'import { defineConfig } from "vite-plus";',
      "",
      "export default defineConfig({});",
    ].join("\n"),
  },
};

export const UnknownLanguage: Story = {
  args: {
    language: "cobol",
    code: [
      "       IDENTIFICATION DIVISION.",
      "       PROGRAM-ID. HELLO.",
      "       PROCEDURE DIVISION.",
      '           DISPLAY "HELLO".',
      "           STOP RUN.",
    ].join("\n"),
  },
};

export const LongLine: Story = {
  args: {
    language: "ts",
    code: [
      'const url = "https://example.com/api/conversations/0190a6c4-7b1e-7c3a-9f2d-4e5b6c7d8e9f/messages?cursor=0190a6c4-7b1e-7c3a-9f2d-4e5b6c7d8e9f&limit=30";',
      "const response = await fetch(url);",
    ].join("\n"),
  },
};
