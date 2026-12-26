type PlainEnterKeyEvent = Pick<KeyboardEvent, "key" | "shiftKey">;

export const isPlainEnterKey = (event: PlainEnterKeyEvent) =>
  event.key === "Enter" && !event.shiftKey;
