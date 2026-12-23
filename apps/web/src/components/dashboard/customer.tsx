"use client";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, BellRing, CarFront, ClipboardCheck, FileText, MessageCircle, Phone, Warehouse } from "lucide-react";
import { api } from "@/lib/api/api";
import { useGarage, useMyBookings, useSavedSearches } from "@/lib/api/extras";
import { useCarSearch } from "@/lib/api/queries";
import { formatRegistration, SERVICES } from "@/lib/schemas/service-request";
import { useCompare, usePriceAlerts, useSaved } from "@/lib/store/saved";
import type { Paginated } from "@/lib/types";
import { ALL_SERVICES_LIVE } from "@/lib/config/launch";
import { carHref, formatPriceShort } from "@/lib/utils/format";
import { CarCard, CarCardSkeleton } from "../common/car/car-card";
import { CarImage } from "../common/car/car-image";
import { Alert, Badge, buttonClass } from "../common/ui";
import { Empty, fmtDate, Kpis, Panel, PanelLink, pretty, statusTone } from "./common";
import { CustomerBookings } from "./extras/bookings";
import { GarageReminders } from "./extras/garage";
import { SavedSearches } from "./extras/searches";

interface Enquiry {
  id: string;
  status: string;
  source: string;
  message: string | null;
  createdAt: string;
  vehicle: { id: string; title: string; slug: string; city: { name: string; slug: string } | null; coverUrl: string | null; colour: string | null; brand: { name: string }; expectedPrice: number | null; isPublic: boolean } | null;
  dealer: { businessName: string; phone: string | null; whatsapp: string | null } | null;
}
interface CallBack { id: string; service: string; registration: string; pincode: string; status: string; createdAt: string }

/** Lead statuses as the buyer should read them (the dealer sees the raw pipeline stage). */
const BUYER_STATUS: Record<string, string> = {
  NEW: "Sent to dealer",
  CONTACTED: "Dealer contacted you",
  INTERESTED: "Dealer contacted you",
  TEST_DRIVE_SCHEDULED: "Test drive scheduled",
  NEGOTIATION: "In negotiation",
  WON: "Purchased",
  LOST: "Closed",
};
const CALLBACK_STATUS: Record<string, string> = { NEW: "We'll call you soon", CONTACTED: "We called you", CLOSED: "Closed" };
const CLOSED = ["WON", "LOST"];

const digits = (phone: string) => phone.replace(/\D/g, "");

const useEnquiries = () => useQuery({ queryKey: ["customer", "enquiries"], queryFn: () => api<Paginated<Enquiry>>("/me/enquiries?pageSize=50") });
const useCallbacks = () => useQuery({ queryKey: ["customer", "callbacks"], queryFn: () => api<Paginated<CallBack>>("/me/service-requests?pageSize=20") });

export function CustomerOverview() {
  const saved = useSaved();
  const alerts = usePriceAlerts();
  const enquiries = useEnquiries();
  const callbacks = useCallbacks();
  const bookings = useMyBookings();
  const searches = useSavedSearches();
  const garage = useGarage();
  const active = enquiries.data?.items.filter((e) => !CLOSED.includes(e.status)).length;
  // the overview shows only what has something in it; a new account gets three ways to start instead
  const hasBookings = (bookings.data?.length ?? 0) > 0;
  const hasSearches = ALL_SERVICES_LIVE && (searches.data?.length ?? 0) > 0;
  const hasEnquiries = ALL_SERVICES_LIVE && (enquiries.data?.total ?? 0) > 0;
  const loaded = !bookings.isLoading && !enquiries.isLoading && !garage.isLoading;
  const fresh = loaded && !hasBookings && !hasEnquiries && !hasSearches && !garage.data?.length && (!ALL_SERVICES_LIVE || saved.length === 0);
  return (
    <div className="space-y-6">
      <Kpis
        loading={ALL_SERVICES_LIVE ? enquiries.isLoading : bookings.isLoading}
        items={[
          ...(ALL_SERVICES_LIVE
            ? [
                { label: "Enquiries", value: enquiries.data?.total, href: "/dashboard/enquiries" },
                { label: "In progress", value: active, href: "/dashboard/enquiries" },
                { label: "Saved cars", value: saved.length, href: "/dashboard/saved" },
                { label: "Price alerts", value: alerts.length, href: "/dashboard/saved" },
              ]
            : [
                { label: "Inspections", value: bookings.data?.length, href: "/dashboard/bookings" },
                { label: "Cars in my garage", value: garage.data?.length, href: "/dashboard/garage" },
              ]),
          { label: "Call-back requests", value: callbacks.data?.total, href: "/dashboard/requests" },
        ]}
      />
      {fresh && <QuickStart />}
      <GarageReminders compact />
      {hasBookings && <CustomerBookings limit={3} />}
      {hasEnquiries && <CustomerEnquiries limit={3} />}
      {hasSearches && <SavedSearches limit={3} />}
    </div>
  );
}

const STARTS = [
  { href: "/book", icon: ClipboardCheck, title: "Book a PDI", body: "Pick a date and time for a 260-point inspection." },
  ALL_SERVICES_LIVE
    ? { href: "/used-cars", icon: CarFront, title: "Find a car", body: "Save cars and searches; they show up here." }
    : { href: "/sample-report", icon: FileText, title: "See a sample report", body: "What you get after a 260-point inspection." },
  { href: "/dashboard/garage", icon: Warehouse, title: "Add your car", body: "Get reminders before insurance, PUC or a service is due." },
];

/** First visit: three ways to start, instead of a column of empty panels. */
function QuickStart() {
  return (
    <section aria-label="Get started" className="grid gap-3 sm:grid-cols-3">
      {STARTS.map(({ href, icon: Icon, title, body }) => (
        <Link key={href} href={href} className="group flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5 transition-shadow hover:shadow-md">
          <span className="flex items-center justify-between">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-background"><Icon className="h-5 w-5" aria-hidden /></span>
            <ArrowUpRight className="h-4 w-4 text-muted transition-transform group-hover:translate-x-0.5" aria-hidden />
          </span>
          <span>
            <span className="block font-semibold">{title}</span>
            <span className="mt-1 block text-sm text-muted">{body}</span>
          </span>
        </Link>
      ))}
    </section>
  );
}

export function CustomerEnquiries({ limit }: { limit?: number }) {
  const enquiries = useEnquiries();
  const items = (enquiries.data?.items ?? []).slice(0, limit);
  return (
    <Panel title={limit ? "Recent enquiries" : "Enquiries"} action={limit ? <PanelLink href="/dashboard/enquiries">All enquiries</PanelLink> : <PanelLink href="/used-cars">Browse cars</PanelLink>}>
      {enquiries.error && <div className="p-3"><Alert>{enquiries.error.message}</Alert></div>}
      {items.length ? (
        <ul className="divide-y divide-border">
          {items.map((e) => (
            <li key={e.id} className="flex flex-wrap items-center gap-4 px-4 py-3">
              <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-background">
                {e.vehicle && <CarImage url={e.vehicle.coverUrl} alt="" brand={e.vehicle.brand.name} colour={e.vehicle.colour} />}
              </div>
              <div className="min-w-0 flex-1 basis-44">
                {e.vehicle?.isPublic ? (
                  <Link href={carHref(e.vehicle)} className="font-medium hover:underline">{e.vehicle.title}</Link>
                ) : (
                  <p className="font-medium">{e.vehicle?.title ?? "Car no longer listed"}</p>
                )}
                <p className="text-xs text-muted">
                  {[e.dealer?.businessName, e.vehicle?.city?.name, e.vehicle?.expectedPrice ? formatPriceShort(e.vehicle.expectedPrice) : null, `Sent ${fmtDate(e.createdAt)}`].filter(Boolean).join(" · ")}
                </p>
                {e.message && <p className="mt-1 line-clamp-1 text-xs italic text-muted">“{e.message}”</p>}
              </div>
              <Badge tone={statusTone(e.status)}>{BUYER_STATUS[e.status] ?? pretty(e.status)}</Badge>
              {e.dealer && !CLOSED.includes(e.status) && (
                <div className="flex gap-2">
                  {e.dealer.phone && (
                    <a href={`tel:${e.dealer.phone}`} className={buttonClass("outline", "sm")} aria-label={`Call ${e.dealer.businessName}`}>
                      <Phone className="h-3.5 w-3.5" aria-hidden />Call
                    </a>
                  )}
                  {e.dealer.whatsapp && (
                    <a
                      href={`https://wa.me/${digits(e.dealer.whatsapp)}?text=${encodeURIComponent(`Hi, I enquired about the ${e.vehicle?.title ?? "car"} on Vahan Souq.`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonClass("outline", "sm")}
                      aria-label={`WhatsApp ${e.dealer.businessName}`}
                    >
                      <MessageCircle className="h-3.5 w-3.5" aria-hidden />WhatsApp
                    </a>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <Empty>{enquiries.isLoading ? "Loading…" : "You haven't enquired about any cars yet. Open a car and tap Enquire to get in touch with the dealer."}</Empty>
      )}
    </Panel>
  );
}

export function CustomerSaved({ limit }: { limit?: number }) {
  const saved = useSaved();
  const alerts = usePriceAlerts();
  const compare = useCompare();
  // Saved ids live in this browser; "none" keeps the search from returning every car when the list is empty.
  const cars = useCarSearch({ ids: saved.join(",") || "none", pageSize: 100 });
  const watched = new Set(alerts);
  const shown = cars.data?.items.slice(0, limit) ?? [];
  const gone = cars.data ? saved.length - cars.data.items.length : 0;
  return (
    <Panel
      title={limit ? "Saved cars" : `Saved cars (${saved.length})`}
      action={
        limit ? <PanelLink href="/dashboard/saved">All saved cars</PanelLink> : compare.length > 0 ? <PanelLink href="/compare">Compare ({compare.length})</PanelLink> : undefined
      }
    >
      {saved.length === 0 ? (
        <Empty>Tap the heart on any car to save it here.</Empty>
      ) : (
        <div className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3">
          {cars.isLoading
            ? saved.slice(0, 3).map((id) => <CarCardSkeleton key={id} />)
            : shown.map((car) => (
                <div key={car.id} className="relative">
                  <CarCard car={car} />
                  {watched.has(car.id) && (
                    // sits under the card's heart icon (top-3, h-8)
                    <span className="pointer-events-none absolute right-3 top-[3.25rem] inline-flex items-center gap-1 rounded-full bg-surface px-2 py-0.5 text-xs font-semibold shadow">
                      <BellRing className="h-3 w-3 text-accent" aria-hidden />Price alert on
                    </span>
                  )}
                </div>
              ))}
          {!limit && gone > 0 && (
            <p className="text-xs text-muted sm:col-span-2 lg:col-span-3">
              {gone} saved car{gone === 1 ? " is" : "s are"} no longer listed.
            </p>
          )}
        </div>
      )}
    </Panel>
  );
}

export function CustomerRequests() {
  const callbacks = useCallbacks();
  return (
    <Panel title="My call-back requests" action={<PanelLink href="/#call-back">Request a call back</PanelLink>}>
      {callbacks.error && <div className="p-3"><Alert>{callbacks.error.message}</Alert></div>}
      {callbacks.data?.items.length ? (
        <ul className="divide-y divide-border">
          {callbacks.data.items.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1 basis-44">
                <p className="font-medium">{SERVICES.find((s) => s.id === r.service)?.label ?? pretty(r.service)}</p>
                <p className="text-xs text-muted">
                  {[r.registration ? formatRegistration(r.registration) : null, `Pincode ${r.pincode}`, `Requested ${fmtDate(r.createdAt)}`].filter(Boolean).join(" · ")}
                </p>
              </div>
              <Badge tone={statusTone(r.status)}>{CALLBACK_STATUS[r.status] ?? pretty(r.status)}</Badge>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>{callbacks.isLoading ? "Loading…" : `No call-back requests. Ask us about inspections${ALL_SERVICES_LIVE ? ", loans or insurance" : ""} from the home page.`}</Empty>
      )}
    </Panel>
  );
}
