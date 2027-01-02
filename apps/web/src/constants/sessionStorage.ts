/**
 * sessionStorage に置くキーの一覧。
 * キーの頭の ai-chat. は、開発中の localhost などで、ほかのアプリやライブラリのキーと見分けるため
 */
export const SESSION_STORAGE = {
  keys: {
    chatDraft: "ai-chat.chatDraft",
  },
} as const;
