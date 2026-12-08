import { isNearEnd } from "../isNearEnd";

type NearEndCase = {
  scrollTop: number;
  expected: boolean;
  label: string;
};

describe("isNearEnd", () => {
  test.each`
    scrollTop | expected | label
    ${600}    | ${true}  | ${"一番下"}
    ${592}    | ${true}  | ${"一番下までしきい値ちょうど"}
    ${591}    | ${false} | ${"一番下までしきい値より遠い"}
    ${0}      | ${false} | ${"一番上"}
    ${700}    | ${true}  | ${"中身が縮み、一番下より先"}
  `("「$label」の場合、$expected を返すこと", ({ scrollTop, expected }: NearEndCase) => {
    expect(isNearEnd({ scrollHeight: 1000, clientHeight: 400, scrollTop })).toBe(expected);
  });
});
