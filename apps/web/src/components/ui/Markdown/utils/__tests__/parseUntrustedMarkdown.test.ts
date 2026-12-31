import type { BlockNode, InlineNode, MarkdownDocument } from "@tanstack/markdown";

import { parseUntrustedMarkdown } from "../parseUntrustedMarkdown";

type AnyNode = BlockNode | InlineNode;

// ノードのすぐ下の子を返す。箇条書き・表・脚注は、子を children でなく items や header・rows に持つ
const collectChildren = (node: AnyNode): AnyNode[] => {
  switch (node.type) {
    case "list":
      return node.items.flatMap((item) => item.children);
    case "table":
      return [...node.header, ...node.rows.flat()].flatMap((cell) => cell.children);
    case "footnotes":
      return node.items.flatMap((item) => item.children);
    default:
      return "children" in node ? node.children : [];
  }
};

// 文書の中のノードを、入れ子の奥まで全部たどって並べる
const collectNodes = (document: MarkdownDocument): AnyNode[] => {
  const walk = (node: AnyNode): AnyNode[] => [node, ...collectChildren(node).flatMap(walk)];
  return document.children.flatMap(walk);
};

// 文書の中の字（text のノード）だけを、出てくる順につなげる
const collectText = (document: MarkdownDocument): string =>
  collectNodes(document)
    .flatMap((node) => (node.type === "text" ? [node.value] : []))
    .join("");

type HtmlCase = { kind: string; source: string; html: string };
type UnsafeLinkCase = { kind: string; source: string };
type SafeLinkCase = { href: string };

describe("parseUntrustedMarkdown", () => {
  test.each`
    kind      | source                                  | html
    ${"段落"} | ${"<div onclick=alert(1)>中身</div>"}   | ${"<div onclick=alert(1)>"}
    ${"文中"} | ${"前 <img src=x onerror=alert(1)> 後"} | ${"<img src=x onerror=alert(1)>"}
  `("$kind の HTML の場合、HTML の要素にせず、字のまま残すこと", ({ source, html }: HtmlCase) => {
    const document = parseUntrustedMarkdown(source);

    expect(
      collectNodes(document).some((node) => node.type === "html" || node.type === "inlineHtml"),
    ).toBe(false);
    expect(collectText(document)).toContain(html);
  });

  test.each`
    kind                          | source
    ${"javascript:"}              | ${"[押して](javascript:alert(1))"}
    ${"大文字の JAVASCRIPT:"}     | ${"[押して](JAVASCRIPT:alert(1))"}
    ${"参照の形の javascript:"}   | ${"[押して][1]\n\n[1]: javascript:alert(1)"}
    ${"scheme の無い"}            | ${"[押して](/rpc?input=1)"}
    ${"scheme を省いた"}          | ${"[押して](//evil.example)"}
    ${"http でも https でもない"} | ${"[押して](tel:0120000000)"}
  `("$kind の URL の場合、リンクにしないこと", ({ source }: UnsafeLinkCase) => {
    const document = parseUntrustedMarkdown(source);

    expect(collectNodes(document).some((node) => node.type === "link")).toBe(false);
    expect(collectText(document)).toBe("押して");
  });

  test.each`
    href
    ${"http://example.com/a"}
    ${"https://example.com/a"}
  `("$href の URL の場合、リンクにすること", ({ href }: SafeLinkCase) => {
    const document = parseUntrustedMarkdown(`[押して](${href})`);

    expect(collectNodes(document)).toContainEqual(expect.objectContaining({ type: "link", href }));
  });

  test("見出しの場合、id を付けないこと", () => {
    const [heading] = parseUntrustedMarkdown("# 見出し").children;

    expect(heading).toMatchObject({ type: "heading" });
    expect(heading).not.toHaveProperty("id");
  });

  test("脚注の場合、ページの中を飛ぶリンクにせず、番号と中身を字で残すこと", () => {
    const document = parseUntrustedMarkdown("本文[^1]\n\n[^1]: 注の中身");

    expect(
      collectNodes(document).some(
        (node) => node.type === "footnotes" || node.type === "footnoteReference",
      ),
    ).toBe(false);
    expect(collectText(document)).toBe("本文[1]注の中身");
  });

  test("脚注が 2 つ以上の場合、本文の番号と、終わりの箇条書きの順をそろえること", () => {
    const document = parseUntrustedMarkdown("本文[^b]と[^a]\n\n[^a]: A の注\n[^b]: B の注");

    expect(collectText(document)).toBe("本文[1]と[2]B の注A の注");
  });

  test("返答の途中で脚注がある場合、流れている印を脚注でなく本文に付けること", () => {
    const [body, ...footnotes] = parseUntrustedMarkdown("本文[^1]\n\n[^1]: 注", {
      isStreaming: true,
    }).children;

    expect(body).toMatchObject({ children: [{}, {}, { type: "inlineComponent" }] });
    expect(JSON.stringify(footnotes)).not.toContain("inlineComponent");
  });

  test("画像の場合、読み込まずに代わりの文字にすること", () => {
    const document = parseUntrustedMarkdown(
      [
        "![段落の画像](https://example.com/a.png)",
        "**![太字の中の画像](https://example.com/b.png)**",
        "[![リンクの中の画像](https://example.com/c.png)](https://example.com)",
        "- ![箇条書きの画像](https://example.com/d.png)",
        "| 見出し |\n| --- |\n| ![表の画像](https://example.com/e.png) |",
      ].join("\n\n"),
    );

    expect(collectNodes(document).some((node) => node.type === "image")).toBe(false);
    expect(collectText(document)).toBe(
      "段落の画像太字の中の画像リンクの中の画像箇条書きの画像見出し表の画像",
    );
  });

  test("先頭の --- を設定として読まず、本文として残すこと", () => {
    const document = parseUntrustedMarkdown("---\ntitle: 消えない\n---\n\n本文");

    expect(collectText(document)).toContain("title: 消えない");
    expect(collectText(document)).toContain("本文");
  });
});
