const HH_MM_FORMAT = new Intl.DateTimeFormat("ja-JP", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export const formatHhMm = (date: Date) => HH_MM_FORMAT.format(date);
