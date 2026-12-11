import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRouter, RouterProvider } from "@tanstack/react-router";
import { Provider as JotaiProvider } from "jotai/react";
import { createStore } from "jotai/vanilla";

import { JotaiDevTools } from "./components/providers/JotaiDevTools";
import { loadJotaiDevTools } from "./components/providers/JotaiDevTools/loadJotaiDevTools";
import { ToastProvider } from "./components/providers/ToastProvider";
import { routeTree } from "./routeTree.gen";

await loadJotaiDevTools();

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
      <JotaiDevTools />
    </JotaiProvider>
  </QueryClientProvider>
);
