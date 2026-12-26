export const isBlankAreaTarget = (target: EventTarget | null) =>
  target instanceof Element && target.closest("textarea, button") === null;
