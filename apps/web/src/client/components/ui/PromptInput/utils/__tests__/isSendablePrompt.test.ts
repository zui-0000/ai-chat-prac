import { isSendablePrompt } from "../isSendablePrompt";

type SendableCase = {
  label: string;
  value: string;
  isResponding: boolean;
  expected: boolean;
};

describe("isSendablePrompt", () => {
  test.each`
    label               | value           | isResponding | expected
    ${"文がある"}       | ${"こんにちは"} | ${false}     | ${true}
    ${"空"}             | ${""}           | ${false}     | ${false}
    ${"空白と改行だけ"} | ${" \n\t"}      | ${false}     | ${false}
    ${"返答の途中"}     | ${"こんにちは"} | ${true}      | ${false}
  `("「$label」の場合、$expected を返すこと", ({ value, isResponding, expected }: SendableCase) => {
    expect(isSendablePrompt({ value, isResponding })).toBe(expected);
  });
});
