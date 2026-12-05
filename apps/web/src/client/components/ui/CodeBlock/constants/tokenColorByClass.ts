import type { HighlightTokenClass } from "@tanstack/highlight/core";

type TokenColorClassName = "keyword" | "literal" | "comment";

export const TOKEN_COLOR_BY_CLASS: Partial<Record<HighlightTokenClass, TokenColorClassName>> = {
  keyword: "keyword",
  command: "keyword",
  tag: "keyword",
  selector: "keyword",
  deleted: "keyword",
  string: "literal",
  number: "literal",
  literal: "literal",
  attr: "literal",
  inserted: "literal",
  comment: "comment",
  meta: "comment",
};
