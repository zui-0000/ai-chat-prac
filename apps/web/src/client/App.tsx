import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRouter, RouterProvider } from "@tanstack/react-router";
import { Provider as JotaiProvider } from "jotai/react";
import { createStore } from "jotai/vanilla";

import { JotaiDevToolsProvider } from "./components/providers/JotaiDevToolsProvider";
import { ToastProvider } from "./components/providers/ToastProvider";
import { routeTree } from "./routeTree.gen";

// devtools は読み込んだときに jotai の createStore を差し替え、そのあとに作ったストアしか見られない
if (import.meta.env.DEV) {
  await import("jotai-devtools");
}

const queryClient = new QueryClient();
const atomStore = createStore();
const router = createRouter({ routeTree, context: { queryClient, atomStore } });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export const App = () => (
  <QueryClientProvider client={queryClient}>
    <JotaiProvider store={atomStore}>
      <ToastProvider>
        <RouterProvider router={router} />
      </ToastProvider>
      <JotaiDevToolsProvider />
    </JotaiProvider>
  </QueryClientProvider>
);
