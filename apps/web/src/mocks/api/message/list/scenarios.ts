import { ORPCError } from "@orpc/server";

import { os } from "~/mocks/utils/orpcImplementer";

import type { handler } from "./handler";

/**
 * message.list のシナリオの一覧。
 * 別の API の実装を入れると型エラーになる
 */
export const scenarios = {
  // 長い一覧の見た目を確かめる
  many: os.message.list.handler(() =>
    Array.from({ length: 30 }, (_, i) => ({
      id: i + 1,
      text: `メッセージ ${i + 1}`,
      createdAt: new Date(Date.UTC(2026, 0, 1, 0, i)).toISOString(),
    })),
  ),
  // 契約に書いたエラーは、errors から作る。本物と同じ形（コードとメッセージ）で届く
  unauthorized: os.message.list.handler(({ errors }) => {
    throw errors.UNAUTHORIZED();
  }),
  error: os.message.list.handler(() => {
    throw new ORPCError("INTERNAL_SERVER_ERROR", { message: "メッセージを読み込めませんでした" });
  }),
} satisfies Record<string, typeof handler>;
