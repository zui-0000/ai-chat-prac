import { formatHhMm } from "../formatTime";

type FormatTimeCase = {
  hour: number;
  minute: number;
  expected: string;
};

describe("formatHhMm", () => {
  test.each`
    hour  | minute | expected
    ${6}  | ${8}   | ${"06:08"}
    ${0}  | ${0}   | ${"00:00"}
    ${23} | ${59}  | ${"23:59"}
  `(
    "$hour 時 $minute 分の場合、「$expected」を返すこと",
    ({ hour, minute, expected }: FormatTimeCase) => {
      expect(formatHhMm(new Date(2026, 11, 7, hour, minute))).toBe(expected);
    },
  );
});
