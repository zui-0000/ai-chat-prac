import { atom } from "jotai/vanilla";
import { atomWithStorage, createJSONStorage, RESET } from "jotai/vanilla/utils";

import { CHAT_DRAFT } from "~/constants/chatDraft";
import { SESSION_STORAGE } from "~/constants/sessionStorage";

const chatDraftBaseAtom = atomWithStorage(
  SESSION_STORAGE.keys.chatDraft,
  "",
  // サイトのデータを止めたブラウザでは sessionStorage を読むと例外になるので、何も残さない storage で動かす
  createJSONStorage<string>(() => {
    try {
      return sessionStorage;
    } catch {
      return { getItem: () => null, setItem: () => {}, removeItem: () => {} };
    }
  }),
  // 既定では、最初の描画が空の下書きで出て、マウントのあとに保存した値へ差し替わり、ちらつく
  { getOnInit: true },
);
chatDraftBaseAtom.debugLabel = "chatDraftBaseAtom";

export const chatDraftAtom = atom((get) => get(chatDraftBaseAtom));
chatDraftAtom.debugLabel = "chatDraftAtom";

export const isChatDraftEmptyAtom = atom((get) => get(chatDraftBaseAtom).trim() === "");
isChatDraftEmptyAtom.debugLabel = "isChatDraftEmptyAtom";

/**
 * 下書きを書き換える。入力欄の上限を超える分は入れない。
 * 長さは入力欄の maxlength と同じ UTF-16 の単位で数える。上限の位置で絵文字などのサロゲートペアが割れるときは、その 1 文字を入れない
 */
export const updateChatDraftAtom = atom(null, (_get, set, draft: string) => {
  const isPairSplitAtEnd = (draft.codePointAt(CHAT_DRAFT.maxLength - 1) ?? 0) > 0xffff;
  set(
    chatDraftBaseAtom,
    draft.slice(0, isPairSplitAtEnd ? CHAT_DRAFT.maxLength - 1 : CHAT_DRAFT.maxLength),
  );
});
updateChatDraftAtom.debugLabel = "updateChatDraftAtom";

export const clearChatDraftAtom = atom(null, (_get, set) => {
  set(chatDraftBaseAtom, RESET);
});
clearChatDraftAtom.debugLabel = "clearChatDraftAtom";
