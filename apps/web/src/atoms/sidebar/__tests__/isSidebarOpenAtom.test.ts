import { createStore } from "jotai/vanilla";

import { isSidebarOpenAtom } from "~/atoms/sidebar/isSidebarOpenAtom";

describe("isSidebarOpenAtom", () => {
  test("最初は閉じていること", () => {
    const store = createStore();

    expect(store.get(isSidebarOpenAtom)).toBe(false);
  });
});
