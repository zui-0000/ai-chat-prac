import { isSendablePrompt } from "../isSendablePrompt";

type SendableCase = {
  value: string;
  isResponding: boolean;
  expected: boolean;
  label: string;
};

describe("isSendablePrompt", () => {
  test.each`
    value           | isResponding | expected | label
    ${"こんにちは"} | ${false}     | ${true}  | ${"文がある"}
    ${""}           | ${false}     | ${false} | ${"空"}
    ${" \n\t"}      | ${false}     | ${false} | ${"空白と改行だけ"}
    ${"こんにちは"} | ${true}      | ${false} | ${"返答の途中"}
  `("「$label」の場合、$expected を返すこと", ({ value, isResponding, expected }: SendableCase) => {
    expect(isSendablePrompt({ value, isResponding })).toBe(expected);
  });
});
