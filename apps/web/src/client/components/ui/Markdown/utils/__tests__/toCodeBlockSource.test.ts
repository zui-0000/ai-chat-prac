import { createElement } from "react";

import { toCodeBlockSource } from "../toCodeBlockSource";

describe("toCodeBlockSource", () => {
  test("code の要素の字と言語を返すこと", () => {
    const children = createElement("code", { className: "language-ts" }, "const a = 1;");

    expect(toCodeBlockSource({ children })).toStrictEqual({
      code: "const a = 1;",
      language: "ts",
      title: undefined,
    });
  });

  test.each`
    rawTitle            | title
    ${"vite.config.ts"} | ${"vite.config.ts"}
    ${'"vite.con'}      | ${"vite.con"}
    ${'""'}             | ${undefined}
  `(
    "コードブロックの名前が「$rawTitle」の場合、$title を返すこと",
    ({ rawTitle, title }: { rawTitle: string; title: string | undefined }) => {
      const children = createElement("code", { className: "language-ts" }, "export {};");

      expect(toCodeBlockSource({ children, "data-code-title": rawTitle }).title).toBe(title);
    },
  );

  test("言語を書いていない場合、言語を返さないこと", () => {
    const children = createElement("code", { className: "language-plaintext" }, "text");

    expect(toCodeBlockSource({ children }).language).toBeUndefined();
  });

  test("code の要素でない場合、空のコードを返すこと", () => {
    expect(toCodeBlockSource({ children: "text" })).toStrictEqual({
      code: "",
      language: undefined,
      title: undefined,
    });
  });
});
