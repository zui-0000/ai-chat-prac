import { createStore } from "jotai/vanilla";

import {
  chatDraftAtom,
  clearChatDraftAtom,
  isChatDraftEmptyAtom,
  updateChatDraftAtom,
} from "#/client/atoms/chat/chatDraftAtom.ts";
import { CHAT_DRAFT } from "#/client/constants/chatDraft.ts";
import { SESSION_STORAGE } from "#/client/constants/sessionStorage.ts";

type UpdateCase = {
  case: string;
  draft: string;
  expected: string;
};

type EmptyCase = {
  case: string;
  draft: string;
  expected: boolean;
};

describe("chatDraftAtom", () => {
  test("保存した下書きが無い場合、空を返すこと", () => {
    const store = createStore();

    expect(store.get(chatDraftAtom)).toBe("");
  });

  test("sessionStorage に下書きが残っている場合、マウントしたときにそれを返すこと", () => {
    sessionStorage.setItem(SESSION_STORAGE.keys.chatDraft, JSON.stringify("こんにちは"));
    const store = createStore();

    store.sub(chatDraftAtom, () => {});

    expect(store.get(chatDraftAtom)).toBe("こんにちは");
  });
});

describe("updateChatDraftAtom", () => {
  test("書き込んだ下書きを sessionStorage に残すこと", () => {
    const store = createStore();

    store.set(updateChatDraftAtom, "こんにちは");

    expect(sessionStorage.getItem(SESSION_STORAGE.keys.chatDraft)).toBe(
      JSON.stringify("こんにちは"),
    );
  });

  test.each`
    case                            | draft                                           | expected
    ${"上限の長さまで"}             | ${"あ".repeat(CHAT_DRAFT.maxLength)}            | ${"あ".repeat(CHAT_DRAFT.maxLength)}
    ${"上限の長さを超える"}         | ${"あ".repeat(CHAT_DRAFT.maxLength + 1)}        | ${"あ".repeat(CHAT_DRAFT.maxLength)}
    ${"上限の位置で絵文字が割れる"} | ${"あ".repeat(CHAT_DRAFT.maxLength - 1) + "😀"} | ${"あ".repeat(CHAT_DRAFT.maxLength - 1)}
    ${"上限の位置で絵文字が終わる"} | ${"あ".repeat(CHAT_DRAFT.maxLength - 2) + "😀"} | ${"あ".repeat(CHAT_DRAFT.maxLength - 2) + "😀"}
  `("「$case」の場合、上限の長さまでを下書きにすること", ({ draft, expected }: UpdateCase) => {
    const store = createStore();

    store.set(updateChatDraftAtom, draft);

    expect(store.get(chatDraftAtom)).toBe(expected);
  });
});

describe("isChatDraftEmptyAtom", () => {
  test.each`
    case                | draft           | expected
    ${"何も無い"}       | ${""}           | ${true}
    ${"空白と改行だけ"} | ${" \n　"}      | ${true}
    ${"文がある"}       | ${"こんにちは"} | ${false}
  `("「$case」の場合、$expected を返すこと", ({ draft, expected }: EmptyCase) => {
    const store = createStore();

    store.set(updateChatDraftAtom, draft);

    expect(store.get(isChatDraftEmptyAtom)).toBe(expected);
  });
});

describe("clearChatDraftAtom", () => {
  test("下書きを空に戻すこと", () => {
    const store = createStore();
    store.set(updateChatDraftAtom, "こんにちは");

    store.set(clearChatDraftAtom);

    expect(store.get(chatDraftAtom)).toBe("");
  });
});
