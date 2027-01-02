import { toElapsedLabel } from "../toElapsedLabel";

type ToElapsedLabelCase = { case: string; seconds: number; expected: string };

describe("toElapsedLabel", () => {
  test.each`
    case                        | seconds | expected
    ${"0 秒"}                   | ${0}    | ${"0秒"}
    ${"1 分の手前"}             | ${59}   | ${"59秒"}
    ${"ちょうど 1 分"}          | ${60}   | ${"1分0秒"}
    ${"1 分を超えた"}           | ${65}   | ${"1分5秒"}
    ${"1 時間の手前"}           | ${3599} | ${"59分59秒"}
    ${"ちょうど 1 時間"}        | ${3600} | ${"1時間0分"}
    ${"1 時間を超えて秒がある"} | ${3959} | ${"1時間5分"}
  `("「$case」の場合、$expected を返すこと", ({ seconds, expected }: ToElapsedLabelCase) => {
    expect(toElapsedLabel(seconds)).toBe(expected);
  });
});
