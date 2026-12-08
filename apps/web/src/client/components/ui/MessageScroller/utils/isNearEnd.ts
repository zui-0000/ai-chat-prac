import { END_DISTANCE_THRESHOLD_PX } from "../constants/endDistanceThresholdPx";

type ScrollPosition = {
  scrollHeight: number;
  clientHeight: number;
  scrollTop: number;
};

// スクロールの位置が、一番下まで END_DISTANCE_THRESHOLD_PX 以内かを返す
export const isNearEnd = ({ scrollHeight, clientHeight, scrollTop }: ScrollPosition) =>
  scrollHeight - clientHeight - scrollTop <= END_DISTANCE_THRESHOLD_PX;
