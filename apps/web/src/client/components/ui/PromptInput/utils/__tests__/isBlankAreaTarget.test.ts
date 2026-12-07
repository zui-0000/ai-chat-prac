import { isBlankAreaTarget } from "../isBlankAreaTarget";

type BlankAreaCase = { label: string; html: string; expected: boolean };

describe("isBlankAreaTarget", () => {
  test.each`
    label                     | html                                          | expected
    ${"書く欄"}               | ${"<textarea data-target></textarea>"}        | ${false}
    ${"ボタンの中のアイコン"} | ${"<button><svg data-target></svg></button>"} | ${false}
    ${"箱の余白"}             | ${"<div data-target></div>"}                  | ${true}
  `("「$label」を押した場合、$expected を返すこと", ({ html, expected }: BlankAreaCase) => {
    const form = document.createElement("form");
    form.innerHTML = html;

    expect(isBlankAreaTarget(form.querySelector("[data-target]"))).toBe(expected);
  });

  test("押したものが無い場合、false を返すこと", () => {
    expect(isBlankAreaTarget(null)).toBe(false);
  });
});
