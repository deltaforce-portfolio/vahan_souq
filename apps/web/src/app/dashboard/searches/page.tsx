import type { Metadata } from "next";
import { SearchesSection } from "@/components/dashboard/extras/searches";

export const metadata: Metadata = { title: "Saved searches" };

export default function Page() {
  return <SearchesSection />;
}
