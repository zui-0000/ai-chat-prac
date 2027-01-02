import { isSubmitKey } from "../isSubmitKey";

type KeyCase = {
  case: string;
  key: string;
  shiftKey: boolean;
  isComposing: boolean;
  keyCode: number;
  expected: boolean;
};

describe("isSubmitKey", () => {
  test.each`
    case                                                | key        | shiftKey | isComposing | keyCode | expected
    ${"Enter"}                                          | ${"Enter"} | ${false} | ${false}    | ${13}   | ${true}
    ${"変換を確定する Enter"}                           | ${"Enter"} | ${false} | ${true}     | ${229}  | ${false}
    ${"変換の終わりのあとに届く、変換を確定する Enter"} | ${"Enter"} | ${false} | ${false}    | ${229}  | ${false}
  `(
    "「$case」の場合、$expected を返すこと",
    ({ key, shiftKey, isComposing, keyCode, expected }: KeyCase) => {
      // oxlint-disable-next-line typescript/no-deprecated -- Safari で変換を確定する Enter を確かめるには、非推奨の keyCode を渡す必要がある
      expect(isSubmitKey({ key, shiftKey, isComposing, keyCode })).toBe(expected);
    },
  );
});
