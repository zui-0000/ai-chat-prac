import type { HighlightTokenClass } from "@tanstack/highlight/core";

type TokenColorClassName =
  | "keyword"
  | "string"
  | "tag"
  | "type"
  | "function"
  | "property"
  | "comment";

export const TOKEN_COLOR_BY_CLASS: Partial<Record<HighlightTokenClass, TokenColorClassName>> = {
  keyword: "keyword",
  deleted: "keyword",
  string: "string",
  number: "string",
  literal: "string",
  tag: "tag",
  selector: "tag",
  inserted: "tag",
  type: "type",
  function: "function",
  command: "function",
  property: "property",
  attr: "property",
  comment: "comment",
  meta: "comment",
};
