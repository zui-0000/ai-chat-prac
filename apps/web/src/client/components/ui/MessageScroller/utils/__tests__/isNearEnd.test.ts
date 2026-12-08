import { isNearEnd } from "../isNearEnd";

type NearEndCase = {
  label: string;
  scrollTop: number;
  expected: boolean;
};

describe("isNearEnd", () => {
  test.each`
    label                           | scrollTop | expected
    ${"一番下"}                     | ${600}    | ${true}
    ${"一番下までしきい値ちょうど"} | ${592}    | ${true}
    ${"一番下までしきい値より遠い"} | ${591}    | ${false}
    ${"一番上"}                     | ${0}      | ${false}
    ${"中身が縮み、一番下より先"}   | ${700}    | ${true}
  `("「$label」の場合、$expected を返すこと", ({ scrollTop, expected }: NearEndCase) => {
    expect(isNearEnd({ scrollHeight: 1000, clientHeight: 400, scrollTop })).toBe(expected);
  });
});
