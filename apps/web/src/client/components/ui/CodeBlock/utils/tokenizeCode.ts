import { tokenize, type HighlightToken } from "@tanstack/highlight";

export const tokenizeCode = (code: string, language: string | undefined): HighlightToken[] =>
  tokenize(code, { lang: language }).tokens;
