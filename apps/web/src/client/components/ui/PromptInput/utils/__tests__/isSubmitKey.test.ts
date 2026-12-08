import { isSubmitKey } from "../isSubmitKey";

type KeyCase = {
  label: string;
  key: string;
  shiftKey: boolean;
  isComposing: boolean;
  keyCode: number;
  expected: boolean;
};

describe("isSubmitKey", () => {
  test.each`
    label                                               | key        | shiftKey | isComposing | keyCode | expected
    ${"Enter"}                                          | ${"Enter"} | ${false} | ${false}    | ${13}   | ${true}
    ${"変換を確定する Enter"}                           | ${"Enter"} | ${false} | ${true}     | ${229}  | ${false}
    ${"変換の終わりのあとに届く、変換を確定する Enter"} | ${"Enter"} | ${false} | ${false}    | ${229}  | ${false}
  `(
    "「$label」の場合、$expected を返すこと",
    ({ key, shiftKey, isComposing, keyCode, expected }: KeyCase) => {
      expect(isSubmitKey({ key, shiftKey, isComposing, keyCode })).toBe(expected);
    },
  );
});
