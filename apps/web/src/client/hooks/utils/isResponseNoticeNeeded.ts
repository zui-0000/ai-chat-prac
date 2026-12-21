type ResponseNotice = {
  isResponding: boolean;
  isPageHidden: boolean;
};

/** 返答が終わっていて、ほかのタブを見ているときだけ、知らせが要る */
export const isResponseNoticeNeeded = ({ isResponding, isPageHidden }: ResponseNotice) =>
  !isResponding || isPageHidden;
