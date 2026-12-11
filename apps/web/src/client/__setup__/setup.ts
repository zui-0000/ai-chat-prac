import { resetMockData, server } from "#/client/mocks/node.ts";

// beforeAll では遅い。RPCLink は作られたときの fetch を覚えるので、MSW が差し替える前に作られると MSW を通らない
server.listen({ onUnhandledFrame: "error" });

afterEach(() => {
  server.resetHandlers();
  resetMockData();
  // jsdom の storage はファイルの中のテストをまたいで残り、atomWithStorage の atom はマウントしたときに読み直す
  sessionStorage.clear();
  localStorage.clear();
});

afterAll(() => server.close());
