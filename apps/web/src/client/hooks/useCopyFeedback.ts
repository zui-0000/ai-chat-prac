import { useEffect, useRef, useState } from "react";

import { COPY_FEEDBACK } from "#/client/constants/copyFeedback.ts";

import { toAnnouncedMessage } from "./utils/toAnnouncedMessage";

type CopyResult = keyof typeof COPY_FEEDBACK.messageByResult;

/**
 * 文字をクリップボードにコピーし、できたかどうかを見た目と読み上げで知らせる。
 *
 * - `handleCopy` は、コピーのボタンの `onClick` に渡す
 * - `copyResult`（コピーできた・できなかった）と `statusMessage`（読み上げる文）は、決まった時間がたつと消える
 */
export const useCopyFeedback = (text: string) => {
  const [copyResult, setCopyResult] = useState<CopyResult | null>(null);
  const [statusMessage, setStatusMessage] = useState("");
  const resetTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lastMessageRef = useRef("");

  useEffect(() => () => clearTimeout(resetTimerRef.current), []);

  const showCopyResult = (result: CopyResult) => {
    clearTimeout(resetTimerRef.current);
    const announcedMessage = toAnnouncedMessage(
      COPY_FEEDBACK.messageByResult[result],
      lastMessageRef.current,
    );
    lastMessageRef.current = announcedMessage;
    setCopyResult(result);
    setStatusMessage(announcedMessage);
    resetTimerRef.current = setTimeout(() => {
      setCopyResult(null);
      setStatusMessage("");
    }, COPY_FEEDBACK.hideAfterMs);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      showCopyResult("copied");
    } catch {
      showCopyResult("failed");
    }
  };

  return { copyResult, statusMessage, handleCopy };
};
