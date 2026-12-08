import { ScrollArea } from "@base-ui/react/scroll-area";
import { ArrowDownIcon } from "lucide-react";
import type { ReactNode } from "react";

import { IconButton } from "#/client/components/ui/IconButton/index.tsx";
import * as Tooltip from "#/client/components/ui/Tooltip/index.tsx";

import { END_DISTANCE_THRESHOLD_PX } from "./constants/endDistanceThresholdPx";
import { SCROLL_TO_END_LABEL } from "./constants/scrollToEndLabel";
import { useStickToEnd } from "./hooks/useStickToEnd";

import styles from "./index.module.css";

// 置く位置や間隔は使う側の親が決めるので、className と style は受け付けない
type MessageScrollerProps = {
  /** スクロール領域の名前（「発言」など）。読み上げで、どのスクロール領域かを伝える */
  "aria-label": string;
  /** 返答が流れている途中か。途中は、流れてくる文を細切れに読み上げさせない */
  isResponding?: boolean;
  /** 発言（ChatMessage など）を、古いものから順に並べて渡す */
  children: ReactNode;
};

export const MessageScroller = ({ isResponding = false, ...props }: MessageScrollerProps) => {
  const { viewportRef, contentRef, handleScrollToEnd, handleScrollToEndBlur } = useStickToEnd();

  return (
    <ScrollArea.Root
      className={styles.root}
      overflowEdgeThreshold={{ yEnd: END_DISTANCE_THRESHOLD_PX }}
    >
      <ScrollArea.Viewport
        ref={viewportRef}
        className={styles.viewport}
        role="region"
        aria-label={props["aria-label"]}
      >
        <ScrollArea.Content
          ref={contentRef}
          className={styles.content}
          role="log"
          aria-busy={isResponding}
        >
          {/* Content には Base UI が min-width: fit-content を付け、幅の上限が効かないので、列は中の要素で作る */}
          <div className={styles.column}>{props.children}</div>
        </ScrollArea.Content>
        {/* 位置を保つ基準を発言でなくこの印にし、一番下にいる間だけ伸びた返答に付いていく */}
        <div className={styles.endAnchor} aria-hidden="true" />
      </ScrollArea.Viewport>
      <ScrollArea.Scrollbar className={styles.scrollbar}>
        <ScrollArea.Thumb className={styles.thumb} />
      </ScrollArea.Scrollbar>
      <div className={styles.scrollToEnd}>
        <Tooltip.Root>
          <Tooltip.Trigger
            render={
              <IconButton
                aria-label={SCROLL_TO_END_LABEL}
                onClick={handleScrollToEnd}
                onBlur={handleScrollToEndBlur}
              >
                <ArrowDownIcon />
              </IconButton>
            }
          />
          <Tooltip.Popup>{SCROLL_TO_END_LABEL}</Tooltip.Popup>
        </Tooltip.Root>
      </div>
    </ScrollArea.Root>
  );
};
