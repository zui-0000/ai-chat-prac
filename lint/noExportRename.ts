import { definePlugin, defineRule } from "vite-plus/lint/plugins";
import type { ESTree } from "vite-plus/lint/plugins";

// export の中の名前を文字にする。
// export { a as "b-c" } のように、文字列で書く名前もある
const toName = (name: ESTree.ModuleExportName): string =>
  name.type === "Literal" ? name.value : name.name;

// 代わりの書き方を返す。
// ほかのファイルやライブラリから出し直す名前は、宣言の名前を変えられないことがある。
// default と文字列の名前は、宣言の名前にも import の as の後ろにも書けない。
const toAdvice = (node: ESTree.ExportSpecifier): string => {
  const from = toName(node.local);
  const to = toName(node.exported);
  const isFromOtherFile = node.parent.type === "ExportNamedDeclaration" && node.parent.source;
  if (isFromOtherFile) {
    return `名前のまま出し直します。別の名前で使いたいときは、使う側の import で as を付けます`;
  }
  if (to === "default") {
    return `export default ${from} と書くか、名前のまま export { ${from} } と書きます`;
  }
  if (node.exported.type === "Literal") {
    return `名前のまま export { ${from} } と書きます`;
  }
  return `元の宣言の名前を ${to} に変えて export { ${to} } と書くか、使う側で import { ${from} as ${to} } と書きます`;
};

/**
 * export の as で名前を付け替えるのを止める Oxlint のプラグイン。
 * 名前が変わると、使う側の名前で検索しても、元の宣言にたどり着けない。
 */
export default definePlugin({
  meta: { name: "local" },
  rules: {
    "no-export-rename": defineRule({
      create: (context) => ({
        ExportSpecifier: (node) => {
          const from = toName(node.local);
          const to = toName(node.exported);
          // default は名前が無いので、出し直すときは as で付けるしかない
          if (from === to || from === "default") {
            return;
          }

          context.report({
            node,
            message: `export の as で名前を変えないでください。${toAdvice(node)}`,
          });
        },
      }),
    }),
  },
});
