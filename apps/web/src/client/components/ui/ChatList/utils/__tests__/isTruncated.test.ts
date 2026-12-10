import { isTruncated } from "../isTruncated";

type TruncatedCase = {
  case: string;
  scrollWidth: number;
  expected: boolean;
};

describe("isTruncated", () => {
  test.each`
    case                  | scrollWidth | expected
    ${"幅より長い"}       | ${201}      | ${true}
    ${"幅とちょうど同じ"} | ${200}      | ${false}
    ${"幅より短い"}       | ${120}      | ${false}
  `("「$case」の場合、$expected を返すこと", ({ scrollWidth, expected }: TruncatedCase) => {
    expect(isTruncated({ scrollWidth, clientWidth: 200 })).toBe(expected);
  });
});
