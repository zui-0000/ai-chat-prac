type InlineOverflow = {
  scrollWidth: number;
  clientWidth: number;
};

/** 字が要素の幅に収まらず、末尾が … で切られて（truncate されて）見えているかを返す */
export const isTruncated = ({ scrollWidth, clientWidth }: InlineOverflow) =>
  scrollWidth > clientWidth;
