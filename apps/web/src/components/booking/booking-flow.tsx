"use client";
/**
 * Book a PDI online: service → car → where → slot → review. Styled as the landing page's job card.
 * Booking needs a customer account (OTP sign-in); a signed-out visitor fills the card first, and the draft is
 * kept in sessionStorage across the sign-in round trip. Payment is a demo step: no card details are asked for.
 * PDI prices vary by vehicle segment and none is published, so the card never shows an amount.
 */
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, CalendarClock, CheckCircle2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { BOOKING_STEPS, localDate, useCustomerAction, useSlots, type Booking } from "@/lib/api/extras";
import { useBrands, useCities, useModels } from "@/lib/api/queries";
import { formatRegistration, REG_RE } from "@/lib/schemas/service-request";
import { useAuth } from "@/lib/store/auth-store";
import { cn } from "@/lib/utils/format";
import { Dropdown } from "../common/ui";
import { PlateInput } from "../landing/plate";

type Service = "PDI_USED" | "PDI_NEW";
type LocationType = "SHOWROOM" | "DEALER" | "HOME" | "OTHER";
interface Draft {
  service: Service;
  brandId: string;
  modelId: string;
  year: string;
  registration: string;
  citySlug: string;
  pincode: string;
  locationType: LocationType | "";
  address: string;
  slotDate: string;
  slotTime: string;
}

const DRAFT_KEY = "vs-pdi-draft";
const EMPTY: Draft = { service: "PDI_USED", brandId: "", modelId: "", year: "", registration: "", citySlug: "", pincode: "", locationType: "", address: "", slotDate: "", slotTime: "" };
const tag = "font-mono text-xs uppercase tracking-[0.18em] text-muted";
const line =
  "h-12 w-full border-0 border-b-2 border-foreground/15 bg-transparent px-0 text-lg outline-none transition-colors placeholder:text-muted/50 focus:border-foreground aria-[invalid=true]:border-danger";
const THIS_YEAR = new Date().getFullYear();

const LOCATIONS: Record<Service, { value: LocationType; label: string }[]> = {
  PDI_NEW: [
    { value: "SHOWROOM", label: "Showroom" },
    { value: "DEALER", label: "Stockyard" },
    { value: "OTHER", label: "Somewhere else" },
  ],
  PDI_USED: [
    { value: "DEALER", label: "Dealer's yard" },
    { value: "HOME", label: "Seller's home" },
    { value: "OTHER", label: "Somewhere else" },
  ],
};
export const STEP_LABEL: Record<string, string> = { BOOKED: "Booked", PAID: "Paid", ASSIGNED: "Engineer assigned", ON_SITE: "Inspecting", QC: "Quality review", RELEASED: "Report ready", CANCELLED: "Cancelled" };

function readDraft(): Draft {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    return raw ? { ...EMPTY, ...(JSON.parse(raw) as Partial<Draft>) } : EMPTY;
  } catch {
    return EMPTY;
  }
}

function Pills<T extends string>({ name, value, options, onChange }: { name: string; value: T | ""; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {options.map((o) => (
        <label
          key={o.value}
          className={cn(
            "cursor-pointer rounded-full border px-3.5 py-2 text-sm pointer-coarse:py-3 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent",
            value === o.value ? "border-foreground bg-foreground text-white" : "border-foreground/15 hover:border-foreground/40",
          )}
        >
          <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="sr-only" />
          {o.label}
        </label>
      ))}
    </div>
  );
}

function Block({ n, title, done, children }: { n: string; title: string; done?: boolean; children: React.ReactNode }) {
  return (
    <fieldset className="min-w-0 border-t border-dashed border-foreground/20 pt-6 first:border-t-0 first:pt-0">
      <legend className="flex w-full items-center justify-between">
        <span className={tag}>
          {n} · {title}
        </span>
        {done && <CheckCircle2 className="h-4 w-4 text-success" aria-label="Done" />}
      </legend>
      {children}
    </fieldset>
  );
}

/**
 * Reads ?service= and ?reg= (from the landing plate or links) on top of any draft saved before sign-in.
 * Keyed on the query so a new link starts the card again. This sits under <Suspense>: useSearchParams makes it
 * render in the browser, where sessionStorage exists.
 */
export function BookingFlow() {
  const sp = useSearchParams();
  const service = sp.get("service");
  const reg = sp.get("reg");
  return <Flow key={`${service}|${reg}`} service={service} reg={reg} />;
}

function Flow({ service, reg }: { service: string | null; reg: string | null }) {
  const { user, ready } = useAuth();
  const brands = useBrands();
  const cities = useCities();
  const [d, setD] = useState<Draft>(() => ({
    ...(typeof window === "undefined" ? EMPTY : readDraft()),
    ...(service === "PDI_NEW" || service === "PDI_USED" ? { service } : {}),
    ...(reg ? { registration: formatRegistration(reg.slice(0, 14)) } : {}),
  }));
  const [done, setDone] = useState<Booking | null>(null);
  const [touched, setTouched] = useState(false);
  const doneRef = useRef<HTMLDivElement>(null);
  const doneId = done?.id;
  // the confirmation is much shorter than the form, so on a phone it would end up above the screen
  useEffect(() => {
    if (doneId) doneRef.current?.scrollIntoView({ block: "start" });
  }, [doneId]);
  const models = useModels(d.brandId || undefined);
  const city = cities.data?.find((c) => c.slug === d.citySlug);
  const slots = useSlots(d.slotDate, city?.name ?? "");

  // keep the draft through the sign-in round trip
  useEffect(() => {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(d));
  }, [d]);

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));
  const days = useMemo(() => {
    const out: { date: string; day: string; num: string; month: string }[] = [];
    const base = new Date();
    for (let i = 0; i < 10; i++) {
      const dt = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
      out.push({ date: localDate(dt), day: i === 0 ? "Today" : i === 1 ? "Tmrw" : dt.toLocaleDateString("en-IN", { weekday: "short" }), num: String(dt.getDate()), month: dt.toLocaleDateString("en-IN", { month: "short" }) });
    }
    return out;
  }, []);

  const regClean = d.registration.toUpperCase().replace(/[\s-]/g, "");
  const problems = {
    car: !d.brandId || !d.modelId || !d.year ? "Choose the make, model and year" : regClean && !REG_RE.test(regClean) ? "That number plate doesn't look right. Try TN 38 AB 1234, or leave it empty." : null,
    where: !d.citySlug ? "Choose a city" : !/^[1-9]\d{5}$/.test(d.pincode) ? "Enter a 6-digit pincode" : !d.locationType ? "Tell us where the car is" : d.address.trim().length < 5 ? "Add the address or showroom name" : null,
    slot: !d.slotDate || !d.slotTime ? "Pick a date and a time" : null,
  };
  const firstProblem = problems.car ?? problems.where ?? problems.slot;

  const book = useCustomerAction<void, Booking>(() => ({
    path: "/me/bookings",
    json: {
      service: d.service,
      car: { brand: brands.data?.find((b) => b.id === d.brandId)?.name, model: models.data?.find((m) => m.id === d.modelId)?.name, year: Number(d.year), registration: regClean },
      city: city?.name, pincode: d.pincode, locationType: d.locationType, address: d.address, slotDate: d.slotDate, slotTime: d.slotTime,
    },
  }));
  const pay = useCustomerAction<string, Booking>((id) => ({ path: `/me/bookings/${id}/pay` }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (firstProblem || !user) return;
    book.mutate(undefined, {
      onSuccess: (b) => {
        sessionStorage.removeItem(DRAFT_KEY);
        setDone(b);
      },
      onError: () => {
        void slots.refetch();
        set("slotTime", "");
      },
    });
  }

  if (done) {
    const paid = done.status !== "BOOKED";
    return (
      <div ref={doneRef} className="scroll-mt-24 rounded-[1.75rem] bg-surface" role="status">
        <div className="flex items-center justify-between border-b border-dashed border-foreground/20 px-6 py-4 sm:px-8">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em]">Booking {done.id.slice(-6).toUpperCase()}</span>
          <span className={cn(tag, "text-success")}>{paid ? "Paid" : "Booked"}</span>
        </div>
        <div className="grid gap-6 px-6 py-8 sm:px-8">
          <div>
            <p className="text-3xl font-medium tracking-[-0.03em]">{done.service === "PDI_NEW" ? "New car PDI" : "Used car PDI"} booked.</p>
            <p className="mt-2 text-muted">
              {done.car.year} {done.car.brand} {done.car.model} · {new Date(`${done.slotDate}T${done.slotTime}`).toLocaleString("en-IN", { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" })} · {done.city}
            </p>
          </div>
          <ol className="grid grid-cols-3 gap-y-3 sm:grid-cols-6" aria-label="Booking status">
            {BOOKING_STEPS.map((s, i) => {
              const reached = BOOKING_STEPS.indexOf(done.status as (typeof BOOKING_STEPS)[number]) >= i;
              return (
                <li key={s} className="relative border-t-2 pt-2 pr-2 text-xs" style={{ borderColor: reached ? "var(--foreground)" : "color-mix(in srgb, var(--foreground) 15%, transparent)" }}>
                  <span className={cn("font-mono text-[11px] font-bold uppercase tracking-[0.15em]", reached ? "text-foreground" : "text-muted")}>{STEP_LABEL[s]}</span>
                </li>
              );
            })}
          </ol>
          {!paid ? (
            <div className="rounded-[1.4rem] bg-background p-5">
              <p className="font-medium">Next: pay to confirm the slot</p>
              <p className="mt-1 text-sm text-muted">The price depends on the car&apos;s segment. Our team confirms it with you before you pay.</p>
              <button
                type="button"
                onClick={() => pay.mutate(done.id, { onSuccess: (b) => setDone(b) })}
                disabled={pay.isPending}
                className="mt-4 inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
              >
                {pay.isPending ? "Paying…" : "Pay now (demo)"}
              </button>
              <p className="mt-2 text-xs text-muted">Demo: no money is taken and no card details are asked for. The live site opens the payment gateway (UPI, cards, netbanking) here.</p>
              {pay.error && <p role="alert" className="mt-2 text-sm text-danger">{pay.error}</p>}
            </div>
          ) : (
            <p className="text-muted">Payment received. We&apos;ll assign an engineer and you can follow every step from your dashboard.</p>
          )}
          <div className="flex flex-wrap gap-3">
            <Link href="/dashboard/bookings" className="inline-flex h-12 items-center gap-2 rounded-full bg-foreground px-6 font-semibold text-white">
              Track it in my dashboard <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <button type="button" onClick={() => { setDone(null); setD(EMPTY); setTouched(false); }} className="font-mono text-xs uppercase tracking-[0.18em] underline underline-offset-4">
              Book another car
            </button>
          </div>
        </div>
      </div>
    );
  }

  const signedOut = ready && !user;
  const wrongRole = !!user && user.role !== "CUSTOMER";

  return (
    <form onSubmit={submit} noValidate className="rounded-[1.75rem] bg-surface">
      <div className="flex items-center justify-between border-b border-dashed border-foreground/20 px-6 py-4 sm:px-8">
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em]">PDI booking card</span>
        <span className={tag}>Draft</span>
      </div>

      <div className="grid gap-8 px-6 py-7 sm:px-8">
        <Block n="01" title="Inspection" done>
          <Pills
            name="service"
            value={d.service}
            onChange={(v) => setD((x) => ({ ...x, service: v, locationType: "" }))}
            options={[
              { value: "PDI_USED", label: "Used car PDI" },
              { value: "PDI_NEW", label: "New car PDI" },
            ]}
          />
        </Block>

        <Block n="02" title="The car" done={!problems.car}>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <Dropdown label="Make" placeholder="Make" value={d.brandId} onChange={(v) => setD((x) => ({ ...x, brandId: v, modelId: "" }))} options={(brands.data ?? []).map((b) => ({ value: b.id, label: b.name }))} />
            <Dropdown label="Model" placeholder={d.brandId ? "Model" : "Pick the make first"} disabled={!d.brandId} value={d.modelId} onChange={(v) => set("modelId", v)} options={(models.data ?? []).map((m) => ({ value: m.id, label: m.name }))} />
            <Dropdown label="Year" placeholder="Year" value={d.year} onChange={(v) => set("year", v)} searchable={false} options={Array.from({ length: d.service === "PDI_NEW" ? 2 : 20 }, (_, i) => String((d.service === "PDI_NEW" ? THIS_YEAR + 1 : THIS_YEAR) - i)).map((y) => ({ value: y, label: y }))} />
          </div>
          <label htmlFor="bk-reg" className={cn(tag, "mt-5 block")}>{d.service === "PDI_NEW" ? "Number plate (if allotted)" : "Number plate (optional)"}</label>
          <PlateInput id="bk-reg" className="mt-2 max-w-sm" placeholder="TN 38 AB 1234" maxLength={14} value={d.registration} onChange={(e) => set("registration", e.target.value)} />
          {touched && problems.car && <p className="mt-2 text-xs text-danger">{problems.car}</p>}
        </Block>

        <Block n="03" title="Where the car is" done={!problems.where}>
          <Pills name="location" value={d.locationType} onChange={(v) => set("locationType", v)} options={LOCATIONS[d.service]} />
          <div className="mt-4 grid gap-x-6 gap-y-5 sm:grid-cols-[1fr_10rem]">
            <Dropdown label="City" placeholder="City" value={d.citySlug} onChange={(v) => setD((x) => ({ ...x, citySlug: v, slotTime: "" }))} options={(cities.data ?? []).map((c) => ({ value: c.slug, label: c.name }))} />
            <input aria-label="Pincode" placeholder="Pincode" inputMode="numeric" autoComplete="postal-code" maxLength={6} value={d.pincode} onChange={(e) => set("pincode", e.target.value.replace(/\D/g, ""))} className={cn(line, "h-10 font-mono tracking-[0.2em]")} />
            <input
              aria-label="Address or showroom name"
              placeholder={d.locationType === "SHOWROOM" ? "Showroom name and area" : "Address, landmark"}
              autoComplete="street-address"
              value={d.address}
              onChange={(e) => set("address", e.target.value)}
              className={cn(line, "sm:col-span-2")}
            />
          </div>
          {touched && problems.where && <p className="mt-2 text-xs text-danger">{problems.where}</p>}
        </Block>

        <Block n="04" title="Date and time" done={!problems.slot}>
          <div className="no-scrollbar -mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-1" role="radiogroup" aria-label="Date">
            {days.map((day) => (
              <button
                key={day.date}
                type="button"
                role="radio"
                aria-checked={d.slotDate === day.date}
                onClick={() => setD((x) => ({ ...x, slotDate: day.date, slotTime: "" }))}
                className={cn(
                  "flex w-16 shrink-0 flex-col items-center rounded-2xl border py-2 transition-colors",
                  d.slotDate === day.date ? "border-foreground bg-foreground text-white" : "border-foreground/15 hover:border-foreground/40",
                )}
              >
                <span className="font-mono text-[11px] uppercase tracking-[0.15em] opacity-70">{day.day}</span>
                <span className="text-xl font-medium leading-tight">{day.num}</span>
                <span className="text-xs opacity-70">{day.month}</span>
              </button>
            ))}
          </div>
          {d.slotDate && !city && <p className="mt-3 text-sm text-muted">Choose the city above to see free slots.</p>}
          {d.slotDate && city && (
            <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Time">
              {(slots.data ?? []).map((s) => (
                <button
                  key={s.time}
                  type="button"
                  role="radio"
                  aria-checked={d.slotTime === s.time}
                  disabled={!s.available}
                  onClick={() => set("slotTime", s.time)}
                  className={cn(
                    "inline-flex h-10 items-center gap-1.5 rounded-full border px-4 font-mono text-sm transition-colors disabled:cursor-not-allowed disabled:border-dashed disabled:text-muted/60 disabled:line-through",
                    d.slotTime === s.time ? "border-foreground bg-foreground text-white" : "border-foreground/15 hover:border-foreground/40",
                  )}
                >
                  <CalendarClock className="h-3.5 w-3.5" aria-hidden />
                  {s.time}
                  {!s.available && <span className="sr-only"> (not available)</span>}
                </button>
              ))}
              {slots.isLoading && <span className="text-sm text-muted">Checking free slots…</span>}
              {slots.data && !slots.data.some((s) => s.available) && <span className="text-sm text-muted">No free slots that day. Try another date.</span>}
            </div>
          )}
          {touched && problems.slot && <p className="mt-2 text-xs text-danger">{problems.slot}</p>}
        </Block>

        {book.error && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-danger">{book.error}</p>}
        {wrongRole && <p role="alert" className="rounded-2xl bg-background px-4 py-3 text-sm">Online booking is for customer accounts. Sign out and sign in with your mobile number to book for yourself.</p>}

        <div className="flex flex-col gap-4 border-t border-dashed border-foreground/20 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-sm text-xs text-muted">The price depends on the car&apos;s segment. We confirm it with you before you pay; you can cancel free until an engineer is assigned.</p>
          {signedOut ? (
            <Link
              href="/login?next=/book"
              onClick={() => sessionStorage.setItem(DRAFT_KEY, JSON.stringify(d))}
              className="group inline-flex h-14 items-center justify-between gap-6 rounded-full bg-foreground pl-6 pr-1.5 font-semibold text-white"
            >
              Sign in with OTP to book
              <span className="grid h-11 w-11 place-items-center rounded-full bg-white/15"><ArrowRight className="h-5 w-5" aria-hidden /></span>
            </Link>
          ) : (
            <button
              type="submit"
              disabled={book.isPending || wrongRole}
              className="group inline-flex h-14 items-center justify-between gap-6 rounded-full bg-accent pl-6 pr-1.5 font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
            >
              {book.isPending ? "Booking…" : "Book this slot"}
              <span className="grid h-11 w-11 place-items-center rounded-full bg-white/15 transition-transform group-hover:translate-x-0.5"><ArrowRight className="h-5 w-5" aria-hidden /></span>
            </button>
          )}
        </div>
        {signedOut && <p className="-mt-4 text-right text-xs text-muted">Your answers stay filled in while you sign in.</p>}
      </div>
    </form>
  );
}
