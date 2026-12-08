import { isPlainEnterKey } from "../isPlainEnterKey";

type KeyCase = {
  case: string;
  key: string;
  shiftKey: boolean;
  expected: boolean;
};

describe("isPlainEnterKey", () => {
  test.each`
    case                  | key        | shiftKey | expected
    ${"Enter"}            | ${"Enter"} | ${false} | ${true}
    ${"Shift と Enter"}   | ${"Enter"} | ${true}  | ${false}
    ${"Enter でないキー"} | ${"a"}     | ${false} | ${false}
  `("「$case」の場合、$expected を返すこと", ({ key, shiftKey, expected }: KeyCase) => {
    expect(isPlainEnterKey({ key, shiftKey })).toBe(expected);
  });
});
