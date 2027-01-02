/**
 * 返答にかかった時間を、「42秒」「2分」「1時間5分」の形にする。
 */
export const toDurationLabel = (milliseconds: number): string => {
  const seconds = Math.max(0, Math.floor(milliseconds / 1000));
  if (seconds < 60) {
    return `${seconds}秒`;
  }
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) {
    return `${minutes}分`;
  }
  const restMinutes = minutes % 60;
  return `${Math.floor(minutes / 60)}時間${restMinutes === 0 ? "" : `${restMinutes}分`}`;
};
