"use client";
/**
 * My garage: cars the customer owns, with insurance, PUC and service dates, and reminders when one is
 * due within REMIND_DAYS. Insurance reminders link straight to a renewal quote with the plate filled in.
 */
import Link from "next/link";
import { BellRing, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { daysUntil, useCustomerAction, useGarage, type GarageCar } from "@/lib/api/extras";
import { useBrands, useModels } from "@/lib/api/queries";
import { formatRegistration, REG_RE } from "@/lib/schemas/service-request";
import { cn } from "@/lib/utils/format";
import { ALL_SERVICES_LIVE } from "@/lib/config/launch";
import { Alert, buttonClass, Dropdown } from "../../common/ui";
import { PlateInput } from "../../landing/plate";
import { Empty, fmtDate, Panel, PanelLink } from "../common";
import { DashboardPage } from "../page-frame";

export const REMIND_DAYS = 30;
const THIS_YEAR = new Date().getFullYear();
type Kind = "insurance" | "puc" | "service";
const KIND: Record<Kind, { label: string; field: "insuranceUntil" | "pucUntil" | "serviceDue"; verb: string }> = {
  insurance: { label: "Insurance", field: "insuranceUntil", verb: "expires" },
  puc: { label: "PUC certificate", field: "pucUntil", verb: "expires" },
  service: { label: "Service", field: "serviceDue", verb: "is due" },
};

function dueText(days: number) {
  if (days < 0) return `${-days} day${days === -1 ? "" : "s"} ago`;
  if (days === 0) return "today";
  if (days === 1) return "tomorrow";
  return `in ${days} days`;
}
function DueChip({ label, date }: { label: string; date: string | null }) {
  const days = daysUntil(date);
  const state = days == null ? "unset" : days < 0 ? "over" : days <= REMIND_DAYS ? "soon" : "ok";
  return (
    <div className={cn("rounded-lg border px-3 py-2", state === "over" ? "border-red-200 bg-red-50" : state === "soon" ? "border-amber-200 bg-amber-50" : "border-border")}>
      <p className="text-xs text-muted">{label}</p>
      <p className={cn("text-sm font-medium", state === "over" ? "text-danger" : state === "soon" ? "text-warning" : "")}>
        {days == null ? "Not added" : `${fmtDate(date)} · ${dueText(days)}`}
      </p>
    </div>
  );
}

export function GarageSection() {
  return (
    <DashboardPage href="/dashboard/garage" description="The cars you own. We remind you before the insurance, PUC or service is due.">
      {() => <Garage />}
    </DashboardPage>
  );
}

function Garage() {
  const garage = useGarage();
  const [editing, setEditing] = useState<GarageCar | "new" | null>(null);
  const remove = useCustomerAction((id: string) => ({ path: `/me/garage/${id}/delete` }));
  const cars = garage.data ?? [];
  return (
    <div className="space-y-6">
      <GarageReminders />
      <Panel title="My cars" action={editing ? undefined : <button className={buttonClass("primary", "sm")} onClick={() => setEditing("new")}><Plus className="h-4 w-4" aria-hidden /> Add a car</button>}>
        {(garage.error || remove.error) && <div className="p-3"><Alert>{garage.error?.message ?? remove.error}</Alert></div>}
        {editing && <GarageForm car={editing === "new" ? null : editing} onDone={() => setEditing(null)} />}
        {cars.length ? (
          <ul className="divide-y divide-border">
            {cars.map((c) => (
              <li key={c.id} className="space-y-3 px-4 py-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-medium">{c.year} {c.brand} {c.model}</p>
                    {c.registration && <p className="font-mono text-xs text-muted">{formatRegistration(c.registration)}</p>}
                  </div>
                  <div className="flex gap-2">
                    <button className={buttonClass("outline", "sm")} onClick={() => setEditing(c)} aria-label={`Edit ${c.brand} ${c.model}`}><Pencil className="h-3.5 w-3.5" aria-hidden /> Edit</button>
                    <button className={buttonClass("ghost", "sm")} onClick={() => window.confirm(`Remove the ${c.brand} ${c.model} from your garage?`) && remove.mutate(c.id)} aria-label={`Remove ${c.brand} ${c.model}`}><Trash2 className="h-3.5 w-3.5" aria-hidden /></button>
                  </div>
                </div>
                <div className="grid gap-2 sm:grid-cols-3">
                  {(Object.keys(KIND) as Kind[]).map((k) => <DueChip key={k} label={KIND[k].label} date={c[KIND[k].field]} />)}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          !editing && <Empty>{garage.isLoading ? "Loading…" : "Add the car you own to get reminders before its insurance, PUC or service is due."}</Empty>
        )}
      </Panel>
    </div>
  );
}

function GarageForm({ car, onDone }: { car: GarageCar | null; onDone: () => void }) {
  const brands = useBrands();
  const [brandId, setBrandId] = useState(() => brands.data?.find((b) => b.name === car?.brand)?.id ?? "");
  const models = useModels(brandId || undefined);
  const [model, setModel] = useState(car?.model ?? "");
  const [year, setYear] = useState(car ? String(car.year) : "");
  const [reg, setReg] = useState(car?.registration ? formatRegistration(car.registration) : "");
  const [dates, setDates] = useState({ insuranceUntil: car?.insuranceUntil ?? "", pucUntil: car?.pucUntil ?? "", serviceDue: car?.serviceDue ?? "" });
  const [problem, setProblem] = useState<string | null>(null);
  const save = useCustomerAction(() => ({
    path: "/me/garage",
    json: { id: car?.id, brand: brands.data?.find((b) => b.id === brandId)?.name ?? car?.brand, model, year: Number(year), registration: reg, ...dates },
  }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const clean = reg.toUpperCase().replace(/[\s-]/g, "");
    if (!(brandId || car?.brand) || !model || !year) return setProblem("Choose the make, model and year");
    if (clean && !REG_RE.test(clean)) return setProblem("That number plate doesn't look right. Try TN 38 AB 1234.");
    setProblem(null);
    save.mutate(undefined, { onSuccess: onDone });
  }

  const dateField = (k: keyof typeof dates, label: string) => (
    <label className="block">
      <span className="text-xs font-medium text-muted">{label}</span>
      <input type="date" value={dates[k]} onChange={(e) => setDates((d) => ({ ...d, [k]: e.target.value }))} className="mt-1 h-10 w-full rounded-full bg-background px-4 text-sm outline-none ring-1 ring-transparent focus:ring-foreground" />
    </label>
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-4 border-b border-border bg-background/40 px-4 py-5">
      <p className="font-medium">{car ? `Edit ${car.brand} ${car.model}` : "Add a car"}</p>
      <div className="grid gap-3 sm:grid-cols-3">
        <Dropdown label="Make" placeholder={car?.brand ?? "Make"} value={brandId} onChange={(v) => { setBrandId(v); setModel(""); }} options={(brands.data ?? []).map((b) => ({ value: b.id, label: b.name }))} variant="surface" />
        <Dropdown label="Model" placeholder={model || (brandId ? "Model" : "Pick the make first")} disabled={!brandId} value={models.data?.find((m) => m.name === model)?.id ?? ""} onChange={(v) => setModel(models.data?.find((m) => m.id === v)?.name ?? "")} options={(models.data ?? []).map((m) => ({ value: m.id, label: m.name }))} variant="surface" />
        <Dropdown label="Year" placeholder="Year" value={year} onChange={setYear} searchable={false} options={Array.from({ length: 25 }, (_, i) => String(THIS_YEAR - i)).map((y) => ({ value: y, label: y }))} variant="surface" />
      </div>
      <div className="max-w-sm">
        <span className="text-xs font-medium text-muted">Number plate</span>
        <PlateInput className="mt-1" placeholder="TN 38 AB 1234" maxLength={14} value={reg} onChange={(e) => setReg(e.target.value)} aria-label="Number plate" />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {dateField("insuranceUntil", "Insurance valid until")}
        {dateField("pucUntil", "PUC valid until")}
        {dateField("serviceDue", "Next service due")}
      </div>
      {(problem || save.error) && <Alert>{problem ?? save.error}</Alert>}
      <div className="flex gap-2">
        <button type="submit" className={buttonClass("primary", "md")} disabled={save.isPending}>{save.isPending ? "Saving…" : car ? "Save changes" : "Add to garage"}</button>
        <button type="button" className={buttonClass("outline", "md")} onClick={onDone}>Cancel</button>
      </div>
    </form>
  );
}

/** Everything due within REMIND_DAYS or already overdue, soonest first. Renders nothing when all is fine. */
export function GarageReminders({ compact }: { compact?: boolean }) {
  const garage = useGarage();
  const items = (garage.data ?? [])
    .flatMap((c) =>
      (Object.keys(KIND) as Kind[]).map((k) => ({ car: c, kind: k, days: daysUntil(c[KIND[k].field]) })).filter((x): x is { car: GarageCar; kind: Kind; days: number } => x.days != null && x.days <= REMIND_DAYS),
    )
    .sort((a, b) => a.days - b.days);
  if (!items.length) return null;
  return (
    <Panel title="Reminders" action={compact ? <PanelLink href="/dashboard/garage">My garage</PanelLink> : undefined}>
      <ul className="divide-y divide-border">
        {items.map(({ car, kind, days }) => (
          <li key={`${car.id}-${kind}`} className="flex flex-wrap items-center gap-3 px-4 py-3">
            <BellRing className={cn("h-4 w-4 shrink-0", days < 0 ? "text-danger" : "text-warning")} aria-hidden />
            <p className="min-w-0 flex-1 basis-52 text-sm">
              <span className="font-medium">{KIND[kind].label}</span> for your {car.brand} {car.model}{" "}
              {days < 0 ? <span className="text-danger">expired {dueText(days)}</span> : <>{KIND[kind].verb} <span className="font-medium">{dueText(days)}</span></>}
            </p>
            {ALL_SERVICES_LIVE && kind === "insurance" && (
              <Link href={`/insurance?service=INSURANCE_RENEWAL${car.registration ? `&reg=${car.registration}` : ""}#book`} className={buttonClass("primary", "sm")}>Get renewal quotes</Link>
            )}
            {kind === "puc" && <span className="text-xs text-muted">Visit any authorised PUC testing centre</span>}
          </li>
        ))}
      </ul>
    </Panel>
  );
}
