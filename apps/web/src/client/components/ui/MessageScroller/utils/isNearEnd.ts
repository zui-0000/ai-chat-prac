import { END_DISTANCE_THRESHOLD_PX } from "../constants/endDistanceThresholdPx";

type ScrollPosition = {
  scrollHeight: number;
  clientHeight: number;
  scrollTop: number;
};

export const isNearEnd = ({ scrollHeight, clientHeight, scrollTop }: ScrollPosition) =>
  scrollHeight - clientHeight - scrollTop <= END_DISTANCE_THRESHOLD_PX;
