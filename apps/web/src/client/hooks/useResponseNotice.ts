import { useEffect } from "react";

import { isResponseNoticeNeeded } from "./utils/isResponseNoticeNeeded";

type ResponseNoticeOptions = {
  title: string;
  isResponding: boolean;
  isPageHidden: boolean;
};

/** ほかのタブを見ているあいだに返答が終わったら、タブのタイトルで知らせる */
export const useResponseNotice = ({ title, isResponding, isPageHidden }: ResponseNoticeOptions) => {
  const noticeTitle = isResponseNoticeNeeded({ isResponding, isPageHidden })
    ? `返答が届きました - ${title}`
    : title;

  useEffect(() => {
    document.title = noticeTitle;
  }, [noticeTitle]);
};
