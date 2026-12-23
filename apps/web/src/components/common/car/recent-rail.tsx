"use client";
/** "Recently viewed": cars this browser opened (newest first), minus the one on screen. Hidden until there is one. */
import { useRecent } from "@/lib/store/recent";
import { CarRail } from "./car-rail";

export function RecentRail({ exclude }: { exclude?: string }) {
  const ids = useRecent().filter((id) => id !== exclude);
  if (ids.length === 0) return null;
  return <CarRail title="Recently viewed" subtitle="Saved in this browser only" params={{ ids: ids.join(",") }} href="/used-cars" />;
}
