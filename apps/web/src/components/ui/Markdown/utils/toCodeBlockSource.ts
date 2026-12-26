type CodeBlockSource = {
  code: string;
  language?: string;
  title?: string;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const toOptionalString = (value: unknown): string | undefined =>
  typeof value === "string" ? value : undefined;

// TanStack Markdown は、title="" や、流れている途中の閉じていない title="a を、引用符ごと名前として読む
const toTitle = (value: unknown): string | undefined => {
  const title = typeof value === "string" ? value.replaceAll(/^["']|["']$/g, "") : "";
  return title === "" ? undefined : title;
};

const LANGUAGE_CLASS_PREFIX = "language-";

// 言語を書いていないコードブロックは plaintext が付いて来るので、言語の無いものとして扱う
const toLanguage = (className: unknown): string | undefined =>
  typeof className === "string" &&
  className.startsWith(LANGUAGE_CLASS_PREFIX) &&
  className !== `${LANGUAGE_CLASS_PREFIX}plaintext`
    ? className.slice(LANGUAGE_CLASS_PREFIX.length)
    : undefined;

// TanStack Markdown は、pre の中に code の要素を 1 つ置き、言語を className に、字を children に入れて渡す。
// コードブロックの名前は pre の data-code-title に入れる
export const toCodeBlockSource = (preProps: unknown): CodeBlockSource => {
  const props = isRecord(preProps) ? preProps : {};
  const codeProps =
    isRecord(props.children) && isRecord(props.children.props) ? props.children.props : {};
  return {
    code: toOptionalString(codeProps.children) ?? "",
    language: toLanguage(codeProps.className),
    title: toTitle(props["data-code-title"]),
  };
};
