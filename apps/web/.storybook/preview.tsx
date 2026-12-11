import "#/client/styles/main.css";
import "./preview.css";
import type { Preview } from "@storybook/react-vite";
import { Provider as JotaiProvider } from "jotai/react";
import { GLOBALS_UPDATED, SET_GLOBALS } from "storybook/internal/core-events";
import { addons } from "storybook/preview-api";
import { themes } from "storybook/theming";

// トークンは light-dark() で書いてあるので、<html> の color-scheme を替えるだけで、どの部品も切り替わる
const applyColorScheme = (scheme: unknown) => {
  const root = document.documentElement;
  if (scheme === "light" || scheme === "dark") {
    root.style.colorScheme = scheme;
  } else {
    root.style.removeProperty("color-scheme");
  }
};

// トークンのページ（ストーリーの無い MDX）では decorator が動かないので、Storybook の通知でも付ける。
// storybook/internal は addon を作る人向けの API で、Storybook を上げたときに変わることがある
const channel = addons.getChannel();
channel.on(SET_GLOBALS, ({ globals }) => applyColorScheme(globals.colorScheme));
channel.on(GLOBALS_UPDATED, ({ globals }) => applyColorScheme(globals.colorScheme));

const preview: Preview = {
  globalTypes: {
    colorScheme: {
      description: "配色",
      toolbar: {
        title: "配色",
        icon: "mirror",
        items: [
          // "os" は、OS の設定に合わせる（トークンの color-scheme: light dark のまま）
          { value: "os", title: "OS に合わせる", icon: "browser" },
          { value: "light", title: "ライト", icon: "sun" },
          { value: "dark", title: "ダーク", icon: "moon" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    colorScheme: "os",
  },
  decorators: [
    (Story, { globals }) => {
      applyColorScheme(globals.colorScheme);
      // ストアを渡さないと、Provider がストーリーごとに新しいストアを作る。ストーリーの間で atom の値が混ざらない（storage に置く atom を除く）
      return (
        <JotaiProvider>
          <Story />
        </JotaiProvider>
      );
    },
  ],
  parameters: {
    a11y: {
      config: {
        rules: [
          // Base UI は、ポップアップの前後に、フォーカスを受けてすぐ正しい場所へ移す見えない span を置く。
          // わざと tabIndex を 0 にして aria-hidden を付けているので、この検査からだけ外す。
          // selector は検査の既定の対象を置き換えるので、既定の [aria-hidden="true"] も書く
          {
            id: "aria-hidden-focus",
            selector: '[aria-hidden="true"]:not([data-base-ui-focus-guard])',
          },
        ],
      },
    },
    // 文書のページは、Storybook の画面と同じく OS の設定に合わせる。テーマは読み込むときに決まるので、ツールバーの「配色」とは連動しない
    docs: {
      theme: window.matchMedia("(prefers-color-scheme: dark)").matches ? themes.dark : themes.light,
    },
  },
};

export default preview;
