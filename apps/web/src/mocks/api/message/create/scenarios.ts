import { ORPCError } from "@orpc/server";

import { os } from "~/mocks/utils/orpcImplementer";

import type { handler } from "./handler";

/**
 * message.create のシナリオの一覧。
 * 別の API の実装を入れると型エラーになる
 */
export const scenarios = {
  error: os.message.create.handler(() => {
    throw new ORPCError("INTERNAL_SERVER_ERROR", { message: "メッセージを保存できませんでした" });
  }),
} satisfies Record<string, typeof handler>;
