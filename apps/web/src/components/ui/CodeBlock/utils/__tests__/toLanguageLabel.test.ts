import { toLanguageLabel } from "../toLanguageLabel";

describe("toLanguageLabel", () => {
  test.each`
    language        | label
    ${"ts"}         | ${"TypeScript"}
    ${"typescript"} | ${"TypeScript"}
    ${"c++"}        | ${"C++"}
  `(
    "言語が「$language」の場合、$label を返すこと",
    ({ language, label }: { language: string; label: string }) => {
      expect(toLanguageLabel(language)).toBe(label);
    },
  );

  test("扱わない言語の場合、渡された名前を返すこと", () => {
    expect(toLanguageLabel("cobol")).toBe("cobol");
  });

  test("言語が無い場合、何も返さないこと", () => {
    expect(toLanguageLabel(undefined)).toBeUndefined();
  });
});
