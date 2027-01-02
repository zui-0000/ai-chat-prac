import { isPlainEnterKey } from "./isPlainEnterKey";

type SubmitKeyEvent = Pick<KeyboardEvent, "key" | "shiftKey" | "isComposing" | "keyCode">;

/**
 * 押されたキーが、送信する Enter かを返す。
 * Safari は確定の Enter より先に変換の終わりを伝え、isComposing が false になるので、変換中を表す keyCode の 229 も見る
 */
export const isSubmitKey = (event: SubmitKeyEvent) =>
  isPlainEnterKey(event) && !event.isComposing && event.keyCode !== 229;
