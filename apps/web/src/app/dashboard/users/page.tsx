import type { Metadata } from "next";
import { UsersSection } from "@/components/dashboard/sections";

export const metadata: Metadata = { title: "Users" };

export default function Page() {
  return <UsersSection />;
}
