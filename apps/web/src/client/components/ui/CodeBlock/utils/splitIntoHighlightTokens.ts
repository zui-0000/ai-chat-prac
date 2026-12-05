import { tokenize, type HighlightToken } from "@tanstack/highlight";

export const splitIntoHighlightTokens = (
  code: string,
  language: string | undefined,
): HighlightToken[] => tokenize(code, { lang: language }).tokens;
