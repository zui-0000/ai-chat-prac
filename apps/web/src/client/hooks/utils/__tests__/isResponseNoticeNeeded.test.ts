import { isResponseNoticeNeeded } from "../isResponseNoticeNeeded";

describe("isResponseNoticeNeeded", () => {
  test("返答が終わっていて、ほかのタブを見ていると true になる", () => {
    expect(isResponseNoticeNeeded({ isResponding: false, isPageHidden: true })).toBe(true);
  });

  test("返答の途中で、このタブを見ていると false になる", () => {
    expect(isResponseNoticeNeeded({ isResponding: true, isPageHidden: false })).toBe(false);
  });
});
