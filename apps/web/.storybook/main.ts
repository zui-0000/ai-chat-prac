import type { StorybookConfig } from "@storybook/react-vite";

// apps/web/vite.config.ts のうち、Storybook では動かさない plugin（名前の始まり）。
// TanStack Router はルートの型を書き出し、MSW は Service Worker を配る。どちらも部品とトークンを見るのに要らない
const APP_ONLY_PLUGIN_PREFIXES = ["tanstack", "msw"];

const config: StorybookConfig = {
  stories: ["./index.mdx", "../src/**/*.mdx", "../src/**/*.stories.tsx"],
  storySorts: [
    {
      order: [
        "AI Chat - UI Component Library",
        "UI",
        "Chat",
        "DesignTokens",
        [
          "Color",
          "Font",
          "LineHeight",
          "LetterSpacing",
          "Spacing",
          "Size",
          "BorderWidth",
          "BorderRadius",
          "Elevation",
          "ZIndex",
          "Primitive",
        ],
        "Guidelines",
      ],
    },
  ],
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y", "@storybook/addon-mcp"],
  framework: "@storybook/react-vite",
  core: {
    disableTelemetry: true,
  },
  features: {
    // addon-mcp が、部品とドキュメントの一覧をここから作る
    componentsManifest: true,
    sidebarOnboardingChecklist: false,
    menuOnboardingChecklist: false,
  },
  viteFinal: (viteConfig) => ({
    ...viteConfig,
    plugins: viteConfig.plugins
      ?.flat()
      .filter(
        (plugin) =>
          !(
            plugin &&
            "name" in plugin &&
            APP_ONLY_PLUGIN_PREFIXES.some((prefix) => plugin.name.startsWith(prefix))
          ),
      ),
  }),
};

export default config;
