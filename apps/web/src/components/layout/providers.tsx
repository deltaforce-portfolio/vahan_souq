"use client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { authApi } from "@/lib/api/auth";
import { useAuth } from "@/lib/store/auth-store";

/**
 * Restores the session on first load: GET /me with the session cookies. If the access token has expired,
 * the API client refreshes it once and retries; if there is no session, the visitor is simply signed out.
 */
function AuthBootstrap() {
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const me = await authApi.me();
        if (!cancelled) useAuth.getState().setUser(me);
      } catch {
        if (!cancelled) useAuth.getState().clear();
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
