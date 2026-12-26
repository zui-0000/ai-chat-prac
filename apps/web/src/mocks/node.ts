import { setupServer } from "msw/node";

import { handlers } from "./api/router";

// テストは mocks の中を、入口のこのファイルからだけ読む
export { scenarios } from "./api/scenarios";
export { resetMockData } from "./api/reset";

export const mockServer = setupServer(...handlers);
