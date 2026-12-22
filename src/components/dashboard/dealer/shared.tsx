"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "@/lib/api/api";
import { Alert } from "../../common/ui";
import { pretty } from "../common";

export interface DealerMe { dealer: { id: string; businessName: string; status: string } | null }
export interface Subscription { listingsUsed: number; listingLimit: number; subscription: { endsAt: string; plan: { name: string } } | null }

export const useDealerMe = () => useQuery({ queryKey: ["me"], queryFn: () => api<DealerMe>("/auth/me") });
export const useSubscription = () => useQuery({ queryKey: ["dealer", "subscription"], queryFn: () => api<Subscription>("/dealers/me/subscription") });

/** A dealer action (POST); refreshes the dealer's lists and the dashboard counts on success. */
export function useDealerAction<V>(request: (v: V) => { path: string; json?: unknown }) {
  const qc = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const mutation = useMutation({
    mutationFn: (v: V) => {
      const { path, json } = request(v);
      return api(path, { method: "POST", json });
    },
    onSuccess: () => {
      setError(null);
      void qc.invalidateQueries({ queryKey: ["dealer"] });
      void qc.invalidateQueries({ queryKey: ["dash"] });
    },
    onError: (e: Error) => setError(e.message),
  });
  return { ...mutation, error, setError };
}

/** Explains what a dealer who isn't ACTIVE can and can't do yet. Renders nothing for an active dealer. */
export function DealerStatusAlert() {
  const status = useDealerMe().data?.dealer?.status;
  if (!status || status === "ACTIVE") return null;
  return (
    <Alert tone="info">
      Your dealer account is <strong>{pretty(status)}</strong>.{" "}
      {status === "PENDING_KYC"
        ? "Our team is reviewing your documents. You can list cars once approved."
        : status === "SUSPENDED"
          ? "Your cars are hidden from buyers. Contact support to re-activate your account."
          : status === "REJECTED"
            ? "Your KYC was not approved. Upload corrected documents (the KYC upload screen is the next build step) or contact support."
            : "Contact support for help."}
    </Alert>
  );
}
