import { createHighlighter, type HighlightToken } from "@tanstack/highlight/core";
import { css } from "@tanstack/highlight/languages/css";
import { diff } from "@tanstack/highlight/languages/diff";
import { dockerfile } from "@tanstack/highlight/languages/dockerfile";
import { go } from "@tanstack/highlight/languages/go";
import { html } from "@tanstack/highlight/languages/html";
import { java } from "@tanstack/highlight/languages/java";
import { js } from "@tanstack/highlight/languages/js";
import { json } from "@tanstack/highlight/languages/json";
import { jsx } from "@tanstack/highlight/languages/jsx";
import { kotlin } from "@tanstack/highlight/languages/kotlin";
import { markdown } from "@tanstack/highlight/languages/markdown";
import { python } from "@tanstack/highlight/languages/python";
import { rust } from "@tanstack/highlight/languages/rust";
import { scss } from "@tanstack/highlight/languages/scss";
import { shell } from "@tanstack/highlight/languages/shell";
import { sql } from "@tanstack/highlight/languages/sql";
import { toml } from "@tanstack/highlight/languages/toml";
import { ts } from "@tanstack/highlight/languages/ts";
import { tsx } from "@tanstack/highlight/languages/tsx";
import { yaml } from "@tanstack/highlight/languages/yaml";

const highlighter = createHighlighter({
  languages: [
    css,
    diff,
    dockerfile,
    go,
    html,
    java,
    js,
    json,
    jsx,
    kotlin,
    markdown,
    python,
    rust,
    scss,
    shell,
    sql,
    toml,
    ts,
    tsx,
    yaml,
  ],
});

export const tokenizeCode = (code: string, language: string | undefined): HighlightToken[] =>
  highlighter.tokenize(code, { lang: language }).tokens;
