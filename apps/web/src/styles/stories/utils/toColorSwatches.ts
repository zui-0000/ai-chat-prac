type Token = { name: string; value: string };

/**
 * トークンの一覧を、文字の色（-foreground）を組にした色の見本の一覧にする。
 * 組の無いもの（--color-foreground）は、1 つの色として見本にする
 */
export const toColorSwatches = (tokens: Token[]) => {
  const names = new Set(tokens.map((token) => token.name));
  return tokens
    .filter(
      (token) =>
        !(token.name.endsWith("-foreground") && names.has(token.name.replace(/-foreground$/, ""))),
    )
    .map((token) => {
      const foreground = `${token.name}-foreground`;
      return { name: token.name, foreground: names.has(foreground) ? foreground : undefined };
    });
};
