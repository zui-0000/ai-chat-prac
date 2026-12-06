import { useEffect, useRef, useState } from "react";

import { COPY_FEEDBACK } from "#/client/constants/copyFeedback.ts";

import { toAnnouncedMessage } from "./utils/toAnnouncedMessage";

type CopyResult = keyof typeof COPY_FEEDBACK.messageByResult;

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

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(text);
      showCopyResult("copied");
    } catch {
      showCopyResult("failed");
    }
  };

  return { copyResult, statusMessage, copyToClipboard };
};
