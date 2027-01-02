/**
 * 返答にかかった時間を、「42秒」「2分」「1時間5分」の形にする。
 *
 * 1 分からは秒を出さないので、切り捨てずに四捨五入して、いちばん近い分にする
 */
export const toDurationLabel = (startedAt: Date, finishedAt: Date): string => {
  const seconds = Math.max(0, Math.floor((finishedAt.getTime() - startedAt.getTime()) / 1000));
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
