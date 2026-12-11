// キーの頭の ai-chat: は、同じオリジン（開発中の localhost:5173 など）のほかのアプリのキーと重ならないようにするため
export const SESSION_STORAGE = {
  keys: {
    chatDraft: "ai-chat:chatDraft",
  },
} as const;
