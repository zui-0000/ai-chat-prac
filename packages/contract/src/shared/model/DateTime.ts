import * as v from "valibot";

/**
 * 日時のスキーマ。
 * oRPC の RPC の通信が Date を Date に戻すので、Date のまま運び、文字列との変換を書かない
 */
export const DateTimeSchema = v.date();
export type DateTime = v.InferOutput<typeof DateTimeSchema>;
