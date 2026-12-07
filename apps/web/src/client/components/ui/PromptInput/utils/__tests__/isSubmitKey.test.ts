import { isSubmitKey } from "../isSubmitKey";

type KeyCase = {
  key: string;
  shiftKey: boolean;
  isComposing: boolean;
  keyCode: number;
  expected: boolean;
  label: string;
};

describe("isSubmitKey", () => {
  test.each`
    key        | shiftKey | isComposing | keyCode | expected | label
    ${"Enter"} | ${false} | ${false}    | ${13}   | ${true}  | ${"Enter"}
    ${"Enter"} | ${false} | ${true}     | ${229}  | ${false} | ${"変換を確定する Enter"}
    ${"Enter"} | ${false} | ${false}    | ${229}  | ${false} | ${"変換の終わりのあとに届く、変換を確定する Enter"}
  `(
    "「$label」の場合、$expected を返すこと",
    ({ key, shiftKey, isComposing, keyCode, expected }: KeyCase) => {
      expect(isSubmitKey({ key, shiftKey, isComposing, keyCode })).toBe(expected);
    },
  );
});
