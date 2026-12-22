"use client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { api, refreshAccessToken } from "@/lib/api/api";
import { useAuth } from "@/lib/store/auth-store";
import type { SessionUser } from "@/lib/types";

/** Restores the session from the HttpOnly refresh cookie on first load. */
function AuthBootstrap() {
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const token = await refreshAccessToken();
      if (token && !cancelled) {
        try {
          const me = await api<SessionUser>("/auth/me");
          useAuth.getState().setSession(token, me);
        } catch {
          useAuth.getState().clear();
        }
      }
      if (!cancelled) useAuth.getState().markReady();
    })();
    return () => {
      cancelled = true;
    };
  }, []);
  return null;
}

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(() => new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false } } }));
  return (
    <QueryClientProvider client={client}>
      <AuthBootstrap />
      {children}
    </QueryClientProvider>
  );
}
