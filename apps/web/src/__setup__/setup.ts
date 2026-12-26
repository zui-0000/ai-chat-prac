import { mockServer, resetMockData } from "~/mocks/node";

// beforeAll では遅い。RPCLink は作られたときの fetch を覚えるので、MSW が差し替える前に作られると MSW を通らない
mockServer.listen({ onUnhandledFrame: "error" });

afterEach(() => {
  mockServer.resetHandlers();
  resetMockData();
  // jsdom の storage はファイルの中のテストをまたいで残り、atomWithStorage の atom はマウントしたときに読み直す
  sessionStorage.clear();
  localStorage.clear();
});

afterAll(() => mockServer.close());
