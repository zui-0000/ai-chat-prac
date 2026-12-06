import { toAnnouncedMessage } from "../toAnnouncedMessage";

describe("toAnnouncedMessage", () => {
  test("前と違う文の場合、そのまま返すこと", () => {
    expect(toAnnouncedMessage("コピーしました", "")).toBe("コピーしました");
  });

  test("前と同じ文の場合、前と違う文にして返すこと", () => {
    const announced = toAnnouncedMessage("コピーしました", "コピーしました");

    expect(announced).not.toBe("コピーしました");
    expect(announced.trim()).toBe("コピーしました");
  });

  test("前に足した文と同じ文の場合、足さずに返すこと", () => {
    const lastAnnounced = toAnnouncedMessage("コピーしました", "コピーしました");

    expect(toAnnouncedMessage("コピーしました", lastAnnounced)).toBe("コピーしました");
  });
});
