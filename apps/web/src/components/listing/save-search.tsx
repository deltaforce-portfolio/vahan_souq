"use client";
/**
 * "Save this search" next to the applied filters. Customers get it in their dashboard with a count of cars
 * listed since; a signed-out visitor is sent to sign in and comes back to the same results.
 */
import Link from "next/link";
import { BellPlus, BellRing } from "lucide-react";
import { useState } from "react";
import { api } from "@/lib/api/api";
import { useCustomerAction, useSavedSearches, type SavedSearch } from "@/lib/api/extras";
import type { CarCard, Paginated } from "@/lib/types";
import { useAuth } from "@/lib/store/auth-store";

const chip = "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-foreground/15 bg-white px-3.5 text-[13px] font-medium transition-colors hover:border-foreground";

/** Every car id the search matches right now, so only cars listed later count as new. */
export async function matchingIds(query: string): Promise<string[]> {
  const p = new URLSearchParams(query);
  p.delete("page");
  p.set("pageSize", "100"); // the API caps a page at 100
  const res = await api<Paginated<CarCard>>(`/public/vehicles?${p}`);
  return res.items.map((c) => c.id);
}

export function SaveSearchButton({ label, query }: { label: string; query: string }) {
  const { user, ready } = useAuth();
  const isCustomer = user?.role === "CUSTOMER";
  const searches = useSavedSearches(isCustomer);
  const [justSaved, setJustSaved] = useState(false);
  const save = useCustomerAction<string[], SavedSearch>((seenIds) => ({ path: "/me/searches", json: { label, query, seenIds } }));
  const [busy, setBusy] = useState(false);
  async function onSave() {
    setBusy(true);
    try {
      save.mutate(await matchingIds(query), { onSuccess: () => setJustSaved(true) });
    } catch (e) {
      save.setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (!ready || (user && !isCustomer)) return null;
  const norm = (q: string) => {
    const p = new URLSearchParams(q);
    p.delete("page");
    p.sort();
    return p.toString();
  };
  const already = justSaved || searches.data?.some((s) => s.query === norm(query));

  if (!user) {
    const here = `/used-cars${query ? `?${query}` : ""}`;
    return (
      <Link href={`/login?next=${encodeURIComponent(here)}`} className={chip} title="Sign in to get told about new matches">
        <BellPlus className="h-4 w-4" aria-hidden /> <span className="hidden sm:inline">Save search</span>
      </Link>
    );
  }
  if (already) {
    return (
      <Link href="/dashboard/searches" className={`${chip} border-foreground bg-foreground text-white hover:border-foreground`} title="See your saved searches">
        <BellRing className="h-4 w-4" aria-hidden /> <span className="hidden sm:inline">Saved</span>
      </Link>
    );
  }
  return (
    <button type="button" className={chip} disabled={busy || save.isPending} onClick={onSave} title={save.error ?? "Get told when new cars match"}>
      <BellPlus className="h-4 w-4" aria-hidden /> <span className="hidden sm:inline">{busy || save.isPending ? "Saving…" : "Save search"}</span>
    </button>
  );
}
