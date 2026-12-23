"use client";
/**
 * Saved searches: each one re-runs its filters and counts cars that weren't there when it was saved
 * (or last opened). Opening it marks those as seen.
 */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueries } from "@tanstack/react-query";
import { ArrowUpRight, Trash2 } from "lucide-react";
import { api } from "@/lib/api/api";
import { useCustomerAction, useSavedSearches, type SavedSearch } from "@/lib/api/extras";
import type { CarCard, Paginated } from "@/lib/types";
import { Alert, Badge, buttonClass } from "../../common/ui";
import { Empty, fmtDate, Panel, PanelLink } from "../common";
import { DashboardPage } from "../page-frame";

export function SearchesSection() {
  return (
    <DashboardPage href="/dashboard/searches" description="Searches you saved on the used-car page. We count the cars listed since you last looked.">
      {() => <SavedSearches />}
    </DashboardPage>
  );
}

/** New-match counts for each saved search. */
function useNewMatches(searches: SavedSearch[]) {
  const results = useQueries({
    queries: searches.map((s) => ({
      queryKey: ["cars", "saved-search", s.query],
      queryFn: () => api<Paginated<CarCard>>(`/public/vehicles?${s.query}${s.query ? "&" : ""}pageSize=100`),
      staleTime: 60_000,
    })),
  });
  return searches.map((s, i) => {
    const items = results[i]?.data?.items;
    return { search: s, total: results[i]?.data?.total, fresh: items ? items.filter((c) => !s.seenIds.includes(c.id)) : [] };
  });
}

/** `limit` shows only searches with new matches, for the overview. */
export function SavedSearches({ limit }: { limit?: number }) {
  const router = useRouter();
  const searches = useSavedSearches();
  const rows = useNewMatches(searches.data ?? []);
  const seen = useCustomerAction(({ id, ids }: { id: string; ids: string[] }) => ({ path: `/me/searches/${id}/seen`, json: { ids } }));
  const remove = useCustomerAction((id: string) => ({ path: `/me/searches/${id}/delete` }));
  const shown = limit ? rows.filter((r) => r.fresh.length > 0).slice(0, limit) : rows;
  if (limit && !shown.length) return null;

  function open(r: (typeof rows)[number]) {
    if (r.fresh.length) seen.mutate({ id: r.search.id, ids: r.fresh.map((c) => c.id) });
    router.push(`/used-cars${r.search.query ? `?${r.search.query}` : ""}`);
  }

  return (
    <Panel title={limit ? "New cars for your searches" : "Saved searches"} action={limit ? <PanelLink href="/dashboard/searches">All searches</PanelLink> : <PanelLink href="/used-cars">Search cars</PanelLink>}>
      {(searches.error || remove.error) && <div className="p-3"><Alert>{searches.error?.message ?? remove.error}</Alert></div>}
      {shown.length ? (
        <ul className="divide-y divide-border">
          {shown.map((r) => (
            <li key={r.search.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1 basis-60">
                <p className="truncate font-medium">{r.search.label}</p>
                <p className="text-xs text-muted">
                  Saved {fmtDate(r.search.createdAt)}
                  {r.total != null && ` · ${r.total} car${r.total === 1 ? "" : "s"} match now`}
                </p>
              </div>
              {r.fresh.length > 0 ? <Badge tone="accent">{r.fresh.length} new</Badge> : <span className="text-xs text-muted">No new cars</span>}
              <button className={buttonClass(r.fresh.length ? "primary" : "outline", "sm")} onClick={() => open(r)}>
                View <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
              </button>
              {!limit && (
                <button className={buttonClass("ghost", "sm")} aria-label={`Delete saved search ${r.search.label}`} onClick={() => window.confirm("Delete this saved search?") && remove.mutate(r.search.id)}>
                  <Trash2 className="h-3.5 w-3.5" aria-hidden />
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <Empty>
          {searches.isLoading ? "Loading…" : (
            <>
              No saved searches. Filter cars on the <Link href="/used-cars" className="font-semibold text-accent-hover hover:underline">used-car page</Link> and tap “Save search”.
            </>
          )}
        </Empty>
      )}
      {!limit && <p className="border-t border-border px-4 py-2 text-xs text-muted">New matches show here. Alerts by WhatsApp or email need the live backend and are not part of the demo.</p>}
    </Panel>
  );
}
