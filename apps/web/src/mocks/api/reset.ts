import { resetMessages } from "./message/data";

/**
 * 各コンテキストの Mock の保管を、すべて空に戻す。
 * テストごとに呼ぶ
 */
export const resetMockData = () => {
  resetMessages();
};
