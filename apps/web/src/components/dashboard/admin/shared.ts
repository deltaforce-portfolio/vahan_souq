"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "@/lib/api/api";

/**
 * An admin action (POST) that refreshes every admin list and the dashboard counts when it succeeds.
 * Admin query keys all start with "admin", so one invalidation covers them.
 */
export function useAdminAction<V>(request: (v: V) => { path: string; json?: unknown }) {
  const qc = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const mutation = useMutation({
    mutationFn: (v: V) => {
      const { path, json } = request(v);
      return api(path, { method: "POST", json });
    },
    onSuccess: () => {
      setError(null);
      void qc.invalidateQueries({ queryKey: ["admin"] });
      void qc.invalidateQueries({ queryKey: ["dash"] });
    },
    onError: (e: Error) => setError(e.message),
  });
  return { ...mutation, error };
}
