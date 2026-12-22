import type { Metadata } from "next";
import { EditCarSection } from "@/components/dashboard/sections";

export const metadata: Metadata = { title: "Edit car" };

/** The car is picked by ?id= (not a route segment), so the static export needs only this one page. */
export default function Page() {
  return <EditCarSection />;
}
