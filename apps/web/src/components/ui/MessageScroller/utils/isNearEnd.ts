import { NEAR_END_THRESHOLD_PX } from "../constants/nearEndThresholdPx";

type ScrollPosition = {
  scrollHeight: number;
  clientHeight: number;
  scrollTop: number;
};

/** スクロールの位置が、一番下まで NEAR_END_THRESHOLD_PX 以内かを返す */
export const isNearEnd = ({ scrollHeight, clientHeight, scrollTop }: ScrollPosition) =>
  scrollHeight - clientHeight - scrollTop <= NEAR_END_THRESHOLD_PX;
