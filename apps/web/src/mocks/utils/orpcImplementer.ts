import { implement } from "@orpc/server";

import { contract, toBadRequestData } from "@/contract";

/**
 * Mock の実装の土台。
 * 本物と同じく契約から作るので、返す値が契約とずれると型エラーになる。
 * 入力の検査のエラーも、本物と同じく契約の BAD_REQUEST に作り直す
 */
export const os = implement(contract).use(async ({ next, errors }) => {
  try {
    return await next();
  } catch (error) {
    const data = toBadRequestData(error);
    if (data === undefined) throw error;
    throw errors.BAD_REQUEST({ data });
  }
});
