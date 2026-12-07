import { isPlainEnterKey } from "../isPlainEnterKey";

type KeyCase = {
  key: string;
  shiftKey: boolean;
  expected: boolean;
  label: string;
};

describe("isPlainEnterKey", () => {
  test.each`
    key        | shiftKey | expected | label
    ${"Enter"} | ${false} | ${true}  | ${"Enter"}
    ${"Enter"} | ${true}  | ${false} | ${"Shift と Enter"}
    ${"a"}     | ${false} | ${false} | ${"Enter でないキー"}
  `("「$label」の場合、$expected を返すこと", ({ key, shiftKey, expected }: KeyCase) => {
    expect(isPlainEnterKey({ key, shiftKey })).toBe(expected);
  });
});
