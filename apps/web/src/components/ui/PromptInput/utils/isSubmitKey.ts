import { isPlainEnterKey } from "./isPlainEnterKey";

type SubmitKeyEvent = Pick<KeyboardEvent, "key" | "shiftKey" | "isComposing" | "keyCode">;

/**
 * 押されたキーが、送信する Enter かを返す。
 * Safari は確定の Enter より先に変換の終わりを伝え、isComposing が false になるので、変換中を表す keyCode の 229 も見る
 */
export const isSubmitKey = (event: SubmitKeyEvent) =>
  // oxlint-disable-next-line typescript/no-deprecated -- Safari で変換を確定する Enter は、非推奨の keyCode でしか見分けられない
  isPlainEnterKey(event) && !event.isComposing && event.keyCode !== 229;
