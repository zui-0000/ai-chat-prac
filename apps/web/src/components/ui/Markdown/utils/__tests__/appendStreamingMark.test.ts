import { parseMarkdown } from "@tanstack/markdown/parser";
import { renderMarkdownReact } from "@tanstack/markdown/react";
import { renderToStaticMarkup } from "react-dom/server";

import { appendStreamingMark, STREAMING_MARK_TAG_NAME } from "../appendStreamingMark";

const MARK = "[印]";

const toHtmlWithMark = (source: string): string =>
  renderToStaticMarkup(
    renderMarkdownReact(appendStreamingMark(parseMarkdown(source)), {
      components: { [STREAMING_MARK_TAG_NAME]: () => MARK },
    }),
  );

type MarkedCase = { case: string; source: string; html: string };
type UnmarkedCase = { case: string; source: string };

describe("appendStreamingMark", () => {
  test.each`
    case                        | source                                  | html
    ${"段落"}                   | ${"1 つ目\n\n2 つ目"}                   | ${`2 つ目${MARK}</p>`}
    ${"見出し"}                 | ${"# 見出し"}                           | ${`見出し${MARK}</h1>`}
    ${"リンクで終わる段落"}     | ${"[文書](https://example.com/)"}       | ${`文書</a>${MARK}</p>`}
    ${"箇条書き"}               | ${"- 1 つ目\n- 2 つ目"}                 | ${`2 つ目${MARK}</li></ul>`}
    ${"空の項目が続く箇条書き"} | ${"- 1 つ目\n-\n-"}                     | ${`1 つ目${MARK}</li>`}
    ${"空の項目だけの入れ子"}   | ${"- 親\n  -\n  -"}                     | ${`親${MARK}`}
    ${"空の項目だけの箇条書き"} | ${"本文\n\n-\n-"}                       | ${`本文${MARK}</p>`}
    ${"空の項目だけの引用"}     | ${"本文\n\n> -\n> -"}                   | ${`本文${MARK}</p>`}
    ${"入れ子の箇条書き"}       | ${"- 親\n  - 子 1\n  - 子 2"}           | ${`子 2${MARK}</li></ul></li></ul>`}
    ${"引用"}                   | ${"> 引用"}                             | ${`引用${MARK}</p></blockquote>`}
    ${"表"}                     | ${"| a | b |\n| - | - |\n| 1 | 2 |"}    | ${`2${MARK}</td></tr>`}
    ${"最後の行が書きかけの表"} | ${"| a | b |\n| - | - |\n| 1"}          | ${`1${MARK}</td><td></td></tr>`}
    ${"行を書き始めた表"}       | ${"| a | b |\n| - | - |\n| 1 | 2 |\n|"} | ${`2${MARK}</td></tr>`}
    ${"最初の行を書き始めた表"} | ${"| a | b |\n| - | - |\n|"}            | ${`b${MARK}</th></tr>`}
    ${"見出しの行だけの表"}     | ${"| a | b |\n| - | - |"}               | ${`b${MARK}</th></tr>`}
    ${"脚注"}                   | ${"本文[^1]\n\n[^1]: 注"}               | ${`</sup>${MARK}</p>`}
    ${"脚注のあとの段落"}       | ${"本文[^1]\n\n[^1]: 注\n\n続き"}       | ${`続き${MARK}</p>`}
  `(
    "最後が「$case」の場合、最後の文のうしろに 1 つだけ付けること",
    ({ source, html }: MarkedCase) => {
      const rendered = toHtmlWithMark(source);

      expect(rendered).toContain(html);
      expect(rendered.split(MARK)).toHaveLength(2);
    },
  );

  test.each`
    case                              | source
    ${"空の文字"}                     | ${""}
    ${"コードブロック"}               | ${"本文\n\n```ts\nconst a = 1;"}
    ${"箇条書きの中のコードブロック"} | ${"- 本文\n\n  ```ts\n  const a = 1;"}
    ${"区切りの線"}                   | ${"本文\n\n---"}
  `("最後が「$case」の場合、付けないこと", ({ source }: UnmarkedCase) => {
    expect(toHtmlWithMark(source)).not.toContain(MARK);
  });
});
