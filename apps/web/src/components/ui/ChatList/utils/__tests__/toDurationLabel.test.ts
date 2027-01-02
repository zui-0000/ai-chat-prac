import { toDurationLabel } from "../toDurationLabel";

type ToDurationLabelCase = { case: string; milliseconds: number; expected: string };

describe("toDurationLabel", () => {
  test.each`
    case                      | milliseconds | expected
    ${"終わりが始まりより前"} | ${-1000}     | ${"0秒"}
    ${"1 分未満で端数がある"} | ${42_900}    | ${"42秒"}
    ${"1 分の手前"}           | ${59_999}    | ${"59秒"}
    ${"ちょうど 1 分"}        | ${60_000}    | ${"1分"}
    ${"1 分 29 秒"}           | ${89_000}    | ${"1分"}
    ${"1 分 30 秒"}           | ${90_000}    | ${"2分"}
    ${"59 分 29 秒"}          | ${3_569_000} | ${"59分"}
    ${"59 分 30 秒"}          | ${3_570_000} | ${"1時間"}
    ${"ちょうど 1 時間"}      | ${3_600_000} | ${"1時間"}
    ${"1 時間 5 分"}          | ${3_900_000} | ${"1時間5分"}
  `("「$case」の場合、$expected を返すこと", ({ milliseconds, expected }: ToDurationLabelCase) => {
    const startedAt = new Date(10_000);
    const finishedAt = new Date(startedAt.getTime() + milliseconds);

    expect(toDurationLabel(startedAt, finishedAt)).toBe(expected);
  });
});
