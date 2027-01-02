/**
 * 返答中の時間を、「17秒」「1分5秒」「1時間5分」の形にする。
 *
 * 進んでいる間に桁が消えると字が跳ねるので、下の単位が 0 でも「1分0秒」のように出す
 */
export const toElapsedLabel = (seconds: number): string => {
  if (seconds < 60) {
    return `${seconds}秒`;
  }
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) {
    return `${minutes}分${seconds % 60}秒`;
  }
  return `${Math.floor(minutes / 60)}時間${minutes % 60}分`;
};
