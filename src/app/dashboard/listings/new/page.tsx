import type { Metadata } from "next";
import { AddCarSection } from "@/components/dashboard/sections";

export const metadata: Metadata = { title: "Add a car" };

export default function Page() {
  return <AddCarSection />;
}
