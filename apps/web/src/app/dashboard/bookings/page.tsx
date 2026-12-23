import type { Metadata } from "next";
import { BookingsSection } from "@/components/dashboard/extras/bookings";

export const metadata: Metadata = { title: "PDI bookings" };

export default function Page() {
  return <BookingsSection />;
}
