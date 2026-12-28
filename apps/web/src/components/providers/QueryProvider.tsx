"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { queryRetryOptions } from "@/lib/queryRetry";
import { useAuth } from "./AuthProvider";

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  return (
    <SessionQueries key={user?.userId ?? "guest"}>{children}</SessionQueries>
  );
}

function SessionQueries({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries:
            typeof window === "undefined" ? undefined : queryRetryOptions,
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
