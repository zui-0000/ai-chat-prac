const NO_BREAK_SPACE = "\u00A0";

/**
 * 読み上げる領域に入れる文を返す。
 * VoiceOver は、同じ領域で前と同じ文を読まないので、続けて同じ文を出すときは読まれない空白を足して変える
 */
export const toAnnouncedMessage = (message: string, lastAnnouncedMessage: string): string =>
  message === lastAnnouncedMessage ? `${message}${NO_BREAK_SPACE}` : message;
