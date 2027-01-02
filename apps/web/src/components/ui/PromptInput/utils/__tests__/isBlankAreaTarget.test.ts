import { isBlankAreaTarget } from "../isBlankAreaTarget";

type BlankAreaCase = { case: string; html: string; expected: boolean };

describe("isBlankAreaTarget", () => {
  test.each`
    case                            | html                                                | expected
    ${"印を付けた要素"}             | ${"<div data-blank-area data-target></div>"}        | ${true}
    ${"印を付けた要素の中の文"}     | ${"<div data-blank-area><p data-target></p></div>"} | ${false}
    ${"印を付けた要素の中のリンク"} | ${"<div data-blank-area><a data-target></a></div>"} | ${false}
    ${"印の無いポップアップ"}       | ${"<div role='menuitem' data-target></div>"}        | ${false}
    ${"PromptInput.Textarea"}       | ${"<textarea data-target></textarea>"}              | ${false}
  `("「$case」を押した場合、$expected を返すこと", ({ html, expected }: BlankAreaCase) => {
    const form = document.createElement("form");
    form.innerHTML = html;

    expect(isBlankAreaTarget(form.querySelector("[data-target]"))).toBe(expected);
  });

  test("押したものが無い場合、false を返すこと", () => {
    expect(isBlankAreaTarget(null)).toBe(false);
  });
});
