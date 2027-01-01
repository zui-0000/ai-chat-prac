import { normalizeLanguage } from "@tanstack/highlight";

import { LANGUAGE_LABEL_BY_NAME } from "../constants/languageLabelByName";

/**
 * コードブロックに出す、言語の名前を決める。
 * 色付けのライブラリは、扱わない言語を plaintext に寄せる。その名前では何の言語かわからないので、渡された名前のまま出す
 */
export const toLanguageLabel = (language: string | undefined): string | undefined => {
  if (language === undefined) {
    return undefined;
  }
  const name = normalizeLanguage(language);
  return name === "plaintext" ? language : LANGUAGE_LABEL_BY_NAME[name];
};
