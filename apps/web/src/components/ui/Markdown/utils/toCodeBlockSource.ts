type CodeBlockSource = {
  code: string;
  language?: string;
  title?: string;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const toOptionalString = (value: unknown): string | undefined =>
  typeof value === "string" ? value : undefined;

// コードブロックの名前から引用符を外し、空なら undefined にする。
// TanStack Markdown は、title="" や、流れている途中の閉じていない title="a を、引用符ごと名前として読む。
const toTitle = (value: unknown): string | undefined => {
  const title = typeof value === "string" ? value.replaceAll(/^["']|["']$/g, "") : "";
  return title === "" ? undefined : title;
};

const LANGUAGE_CLASS_PREFIX = "language-";

// className から言語の名前を取り出す。
// 言語を書いていないコードブロックは plaintext が付いて来るので、言語の無いものとして扱う。
const toLanguage = (className: unknown): string | undefined =>
  typeof className === "string" &&
  className.startsWith(LANGUAGE_CLASS_PREFIX) &&
  className !== `${LANGUAGE_CLASS_PREFIX}plaintext`
    ? className.slice(LANGUAGE_CLASS_PREFIX.length)
    : undefined;

/**
 * TanStack Markdown が渡す pre の props から、CodeBlock に渡すコード・言語・名前を取り出す。
 * pre の中には code の要素が 1 つあり、言語は className に、字は children に入って来る。
 * 名前は pre の data-code-title に入って来る。
 */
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
