import { atom } from "jotai/vanilla";
import { atomWithStorage, createJSONStorage, RESET } from "jotai/vanilla/utils";

import { CHAT_DRAFT } from "#/client/constants/chatDraft.ts";

const chatDraftBaseAtom = atomWithStorage(
  "chatDraft",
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

export const updateChatDraftAtom = atom(null, (_get, set, draft: string) => {
  set(chatDraftBaseAtom, draft.slice(0, CHAT_DRAFT.maxLength));
});
updateChatDraftAtom.debugLabel = "updateChatDraftAtom";

export const clearChatDraftAtom = atom(null, (_get, set) => {
  set(chatDraftBaseAtom, RESET);
});
clearChatDraftAtom.debugLabel = "clearChatDraftAtom";
