import type { QueryClient } from "@tanstack/react-query";
import { createRootRouteWithContext } from "@tanstack/react-router";
import type { Store } from "jotai/vanilla";

type RouterContext = {
  queryClient: QueryClient;
  atomStore: Store;
};

export const Route = createRootRouteWithContext<RouterContext>()();
