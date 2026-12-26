import { AiFailedError, NotFoundError, UnauthorizedError } from "@ai-chat/contract";
import { createORPCClient, ORPCError } from "@orpc/client";
import { RPCLink } from "@orpc/client/fetch";
import { os, type RouterClient } from "@orpc/server";

import { createRpcFetch } from "../handler";

// 本物の router は DB を読むので、メソッドの違う手続きだけを持つ router で確かめる
const calls = vi.fn<(name: string) => void>();
const router = {
  read: os.route({ method: "GET" }).handler(() => {
    calls("read");
    return "read";
  }),
  write: os.handler(() => {
    calls("write");
    return "write";
  }),
  replace: os.route({ method: "PUT" }).handler(() => {
    calls("replace");
    return "replace";
  }),
  remove: os.route({ method: "DELETE" }).handler(() => {
    calls("remove");
    return "remove";
  }),
  unauthorized: os.errors({ UNAUTHORIZED: UnauthorizedError }).handler(({ errors }) => {
    throw errors.UNAUTHORIZED();
  }),
  notFound: os.errors({ NOT_FOUND: NotFoundError }).handler(({ errors }) => {
    throw errors.NOT_FOUND();
  }),
  aiFailed: os.errors({ AI_FAILED: AiFailedError }).handler(({ errors }) => {
    throw errors.AI_FAILED();
  }),
};
const rpcFetch = createRpcFetch(router);

const ORIGIN = "https://app.example";

// oRPC のクライアントから呼ぶ。応答を取っておき、ヘッダーを見られるようにする
const createClient = (method: "GET" | "POST" | "DELETE", headers: Record<string, string> = {}) => {
  const responses: Response[] = [];
  const link = new RPCLink({
    url: `${ORIGIN}/rpc`,
    method,
    headers,
    fetch: async (request) => {
      const response = (await rpcFetch(request)) ?? new Response(null, { status: 404 });
      responses.push(response);
      return response;
    },
  });
  const client: RouterClient<typeof router> = createORPCClient(link);
  return { client, responses };
};

const request = (path: string, method: string, headers: Record<string, string>) =>
  new Request(`${ORIGIN}/rpc/${path}`, { method, headers });

type CrossSiteCase = { case: string; header: string; value: string };
type WriteMethodCase = { method: string; path: string };
type SameSiteCase = { from: string; site: string | undefined; origin: string | undefined };

describe("createRpcFetch", () => {
  test("GET と書いた手続きを GET で呼んだ場合、実行して Cache-Control を付けること", async () => {
    const { client, responses } = createClient("GET");

    expect(await client.read()).toBe("read");
    expect(responses[0]?.headers.get("Cache-Control")).toBe("private, no-store");
  });

  test("GET と書いていない手続きを GET で呼んだ場合、弾いて実行しないこと", async () => {
    const { client } = createClient("GET");

    const error = await client.write().catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ORPCError);
    expect((error as ORPCError<string, unknown>).code).toBe("METHOD_NOT_SUPPORTED");
    expect(calls).not.toHaveBeenCalled();
  });

  test("DELETE と書いた手続きを DELETE で呼んだ場合、実行すること", async () => {
    const { client } = createClient("DELETE");

    expect(await client.remove()).toBe("remove");
  });

  test.each`
    method       | site
    ${"HEAD"}    | ${"cross-site"}
    ${"HEAD"}    | ${"same-origin"}
    ${"OPTIONS"} | ${"same-origin"}
    ${"PURGE"}   | ${"same-origin"}
  `(
    "契約で使わない $method を $site から呼んだ場合、405 で断って実行しないこと",
    async ({ method, site }: { method: string; site: string }) => {
      const responses = await Promise.all(
        ["read", "write", "replace", "remove"].map((path) =>
          rpcFetch(request(path, method, { "Sec-Fetch-Site": site })),
        ),
      );

      expect(responses.map((response) => response?.status)).toStrictEqual([405, 405, 405, 405]);
      expect(calls).not.toHaveBeenCalled();
    },
  );

  test.each`
    path              | status
    ${"unauthorized"} | ${401}
    ${"notFound"}     | ${404}
    ${"aiFailed"}     | ${502}
  `(
    "$path が契約のエラーを投げた場合、エラーに書いた $status で返すこと",
    async ({ path, status }: { path: string; status: number }) => {
      const response = await rpcFetch(request(path, "POST", {}));

      expect(response?.status).toBe(status);
    },
  );

  test("router に無い手続きの場合、undefined を返すこと", async () => {
    expect(await rpcFetch(request("unknown", "POST", {}))).toBeUndefined();
  });

  describe.each`
    case                                         | header              | value
    ${"Sec-Fetch-Site がほかのサイト"}           | ${"Sec-Fetch-Site"} | ${"cross-site"}
    ${"Sec-Fetch-Site が同じサイトの別オリジン"} | ${"Sec-Fetch-Site"} | ${"same-site"}
    ${"Origin がほかのサイト"}                   | ${"Origin"}         | ${"https://evil.example"}
  `("「$case」の場合", ({ header, value }: CrossSiteCase) => {
    test.each`
      method      | path
      ${"POST"}   | ${"write"}
      ${"PUT"}    | ${"replace"}
      ${"DELETE"} | ${"remove"}
    `(
      "$method で書き込むと、403 で弾いて実行しないこと",
      async ({ method, path }: WriteMethodCase) => {
        const response = await rpcFetch(request(path, method, { [header]: value }));

        expect(response?.status).toBe(403);
        expect(calls).not.toHaveBeenCalled();
      },
    );
  });

  test.each`
    from                                                           | site             | origin
    ${"同じオリジンのページ"}                                      | ${"same-origin"} | ${ORIGIN}
    ${"アドレスバーなどの、人の操作"}                              | ${"none"}        | ${undefined}
    ${"Sec-Fetch-Site を付けないブラウザの、同じオリジンのページ"} | ${undefined}     | ${ORIGIN}
    ${"ヘッダーを付けない、ブラウザでないクライアント"}            | ${undefined}     | ${undefined}
  `("「$from」から書き込んだ場合、実行すること", async ({ site, origin }: SameSiteCase) => {
    const { client } = createClient("POST", {
      ...(site !== undefined && { "Sec-Fetch-Site": site }),
      ...(origin !== undefined && { Origin: origin }),
    });

    expect(await client.write()).toBe("write");
  });

  test("ほかのサイトからの GET の場合、実行すること", async () => {
    const { client } = createClient("GET", { "Sec-Fetch-Site": "cross-site" });

    expect(await client.read()).toBe("read");
  });
});
