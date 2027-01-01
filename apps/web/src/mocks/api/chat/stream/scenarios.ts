import { ORPCError } from "@orpc/server";
import { delay } from "msw";

import { os } from "~/mocks/utils/orpcImplementer";

import type { handler } from "./handler";
import { mockReply } from "./mockReply";

/**
 * chat.stream のシナリオの一覧。
 * 別の API の実装を入れると型エラーになる
 */
export const scenarios = {
  // 1 文字ずつゆっくり届く。読み込み中の見た目や、途中で止める操作を確かめる
  slow: os.chat.stream.handler(async function* ({ input }) {
    for (const char of mockReply(input.prompt)) {
      await delay(150);
      yield { delta: char };
    }
  }),
  // 返答を流し始める前に、AI が失敗した。契約に書いたエラーなので、errors から作る
  aiFailed: os.chat.stream.handler(({ errors }) => {
    throw errors.AI_FAILED();
  }),
  // 途中まで届いてから切れる
  error: os.chat.stream.handler(async function* ({ input }) {
    for (const char of mockReply(input.prompt).slice(0, 5)) {
      yield { delta: char };
    }
    throw new ORPCError("INTERNAL_SERVER_ERROR", { message: "返答の途中で接続が切れました" });
  }),
} satisfies Record<string, typeof handler>;
