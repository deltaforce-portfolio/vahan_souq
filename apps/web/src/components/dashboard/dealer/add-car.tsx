"use client";
/**
 * Add-car and edit-car wizard for dealers: 5 steps (car, condition, price, photos, review), one react-hook-form
 * form validated by the shared vehicleSchema. Each step checks only its own fields before moving on; the API
 * validates the whole thing again. When adding, typed details (not photos) are kept as a draft in this browser.
 * Editing a car that was sent back resubmits it for approval.
 */
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, ImagePlus, Star, Trash2 } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Controller, useForm, useWatch, type Resolver } from "react-hook-form";
import { api, ApiError } from "@/lib/api/api";
import { useBrands, useCities, useModels, useVariants } from "@/lib/api/queries";
import { formatRegistration } from "@/lib/schemas/service-request";
import { MAX_PHOTOS, MIN_YEAR, MINOR_EDIT_FIELDS, VEHICLE_STEPS, vehicleSchema, type Vehicle, type VehicleInput } from "@/lib/schemas/vehicle";
import { useAuth } from "@/lib/store/auth-store";
import { cn, emi, formatINR, formatKm, formatPriceShort, ownerLabel, titleCase } from "@/lib/utils/format";
import { ACCEPTED_PHOTO_TYPES, resizePhoto } from "@/lib/utils/image";
import { Alert, Button, buttonClass, Dropdown, FieldError, Input, NumberField, Skeleton } from "../../common/ui";
import { PlateInput } from "../../landing/plate";
import { Panel } from "../common";
import { DealerStatusAlert, useDealerMe, useSubscription } from "./shared";

/** Number fields start empty, so the form holds `null` there until the dealer types; the schema turns that into "Enter …". */
type NumKey = "year" | "kmDriven" | "ownerCount" | "expectedPrice";
type Values = Omit<VehicleInput, NumKey> & Record<NumKey, number | null>;

const EMPTY: Values = {
  brandId: "", modelId: "", variantId: "", year: null, registration: "", cityId: "",
  kmDriven: null, ownerCount: null, colour: "", insuranceValidUntil: "",
  expectedPrice: null, isNegotiable: true, emiAvailable: true,
  photos: [], description: "",
};
const COLOURS = ["White", "Silver", "Grey", "Black", "Red", "Blue", "Brown", "Beige", "Green", "Orange", "Yellow"];
const thisYear = new Date().getFullYear();
const YEARS = Array.from({ length: thisYear - MIN_YEAR + 1 }, (_, i) => String(thisYear - i));

// ── draft kept in this browser (photos are left out: too large, and re-adding them is quick) ──
const draftKey = (userId: string) => `vs-add-car-draft:${userId}`;
function readDraft(userId: string): Partial<Values> | null {
  try {
    const raw = localStorage.getItem(draftKey(userId));
    return raw ? (JSON.parse(raw) as Partial<Values>) : null;
  } catch {
    return null;
  }
}

function Field({ id, label, hint, error, children, className }: { id: string; label: string; hint?: string; error?: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-muted">{hint}</p>}
      <FieldError message={error} />
    </div>
  );
}

/** Checkbox-style toggle row. */
function Toggle({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-3 hover:bg-background">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[var(--color-accent)]" />
      <span>
        <span className="block text-sm font-medium">{label}</span>
        <span className="block text-xs text-muted">{hint}</span>
      </span>
    </label>
  );
}

function Stepper({ step, reached, onGo }: { step: number; reached: number; onGo: (i: number) => void }) {
  return (
    <ol className="relative flex gap-2 overflow-x-auto pb-1" aria-label="Steps">
      {VEHICLE_STEPS.map((s, i) => {
        const done = i < step;
        const current = i === step;
        return (
          <li key={s.key} className="min-w-0 flex-1">
            <button
              type="button"
              disabled={i > reached}
              onClick={() => onGo(i)}
              aria-current={current ? "step" : undefined}
              className="group flex w-full flex-col gap-2 text-left pointer-coarse:py-2 disabled:cursor-not-allowed"
            >
              <span className={cn("h-1.5 rounded-full transition-colors", current || done ? "bg-accent" : "bg-foreground/10")} />
              <span className={cn("flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold", current ? "text-foreground" : done ? "text-foreground/70" : "text-muted")}>
                {done ? <Check className="h-3.5 w-3.5 text-accent" aria-hidden /> : <span className="font-mono">{i + 1}</span>}
                <span className={cn(!current && "max-sm:sr-only")}>{s.title}</span>
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

/** The car being edited, as GET /vehicles/:id returns it. */
interface EditCar { id: string; title: string; status: string; rejectionReason: string | null; editable: boolean; values: Values }
type Outcome = "created" | "resubmitted" | "review" | "saved";

function InactiveDealer() {
  return (
    <div className="space-y-4">
      <DealerStatusAlert />
      <Link href="/dashboard/listings" className={buttonClass("outline")}>Back to my cars</Link>
    </div>
  );
}

/** /dashboard/listings/new */
export function AddCarWizard() {
  const userId = useAuth((s) => s.user?.id ?? "");
  const me = useDealerMe();
  const sub = useSubscription();
  // The wizard renders only once the session is known (DashboardPage waits for the user), so the draft can seed the form directly.
  const [initial] = useState<Values>(() => ({ ...EMPTY, ...(userId ? readDraft(userId) : null), photos: [] }));

  if (me.isLoading || sub.isLoading) return <Skeleton className="h-64 w-full" />;
  if (me.data?.dealer?.status !== "ACTIVE") return <InactiveDealer />;
  const left = sub.data ? sub.data.listingLimit - sub.data.listingsUsed : undefined;
  const full = left !== undefined && left <= 0 && (
    <Alert tone="info">
      Your {sub.data?.subscription?.plan.name ?? ""} plan allows {sub.data?.listingLimit} cars and you&apos;re using all of them. Mark sold cars as sold in{" "}
      <Link href="/dashboard/listings" className="font-semibold underline">My cars</Link>, or <Link href="/dashboard/plan" className="font-semibold underline">see plans</Link>.
    </Alert>
  );
  return <CarWizard initial={initial} listingsLeft={left} blocked={full || undefined} />;
}

/** /dashboard/listings/edit?id=… (a query parameter, not a route segment, so the static export needs no page per car) */
export function EditCarWizard() {
  const id = useSearchParams().get("id") ?? "";
  const me = useDealerMe();
  const car = useQuery({ queryKey: ["dealer", "car", id], queryFn: () => api<EditCar>(`/vehicles/${encodeURIComponent(id)}`), enabled: !!id, retry: false });

  const back = <Link href="/dashboard/listings" className={buttonClass("outline")}>Back to my cars</Link>;
  if (!id) return <div className="space-y-4"><Alert>No car was chosen to edit.</Alert>{back}</div>;
  if (me.isLoading || car.isLoading) return <Skeleton className="h-64 w-full" />;
  if (me.data?.dealer?.status !== "ACTIVE") return <InactiveDealer />;
  if (car.error || !car.data) return <div className="space-y-4"><Alert>{car.error?.message ?? "This car couldn't be loaded."}</Alert>{back}</div>;
  if (!car.data.editable) return <div className="space-y-4"><Alert tone="info">{car.data.title} is {car.data.status === "SOLD" ? "sold" : car.data.status.toLowerCase()}, so it can&apos;t be edited.</Alert>{back}</div>;
  // keyed by id: opening another car starts a fresh form with that car's values
  return <CarWizard key={car.data.id} initial={{ ...EMPTY, ...car.data.values }} edit={car.data} />;
}

function CarWizard({ initial, edit, listingsLeft, blocked }: { initial: Values; edit?: EditCar; listingsLeft?: number; blocked?: ReactNode }) {
  const userId = useAuth((s) => s.user?.id ?? "");
  const qc = useQueryClient();
  const uid = useId();

  const [step, setStep] = useState(0);
  // editing: every step already has values, so all are open from the start
  const [reached, setReached] = useState(edit ? VEHICLE_STEPS.length - 1 : 0);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ title: string; outcome: Outcome } | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoErrors, setPhotoErrors] = useState<string[]>([]);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const form = useForm<Values, unknown, Vehicle>({
    // The schema's input type has plain numbers; the form holds null until a number is typed (see Values).
    resolver: zodResolver(vehicleSchema) as unknown as Resolver<Values, unknown, Vehicle>,
    defaultValues: initial,
    mode: "onTouched",
  });
  const { control, register, trigger, handleSubmit, setValue, getValues, reset, formState } = form;
  const { errors, isSubmitting, dirtyFields } = formState;
  // A live car edited beyond price, finance options or description goes back to review (the API applies the same rule).
  const goesBackToReview = (edit?.status === "LIVE" || edit?.status === "BOOKED") && Object.keys(dirtyFields).some((k) => !MINOR_EDIT_FIELDS.includes(k as keyof VehicleInput));
  const [brandId, modelId, variantId, cityId, photos, description, price] = useWatch({ control, name: ["brandId", "modelId", "variantId", "cityId", "photos", "description", "expectedPrice"] });

  const brands = useBrands();
  const models = useModels(brandId || undefined);
  const variants = useVariants(modelId || undefined);
  const cities = useCities();

  // adding: keep saving the draft as the dealer types (AddCarWizard loaded it into the starting values)
  useEffect(() => {
    if (!userId || edit) return;
    return form.subscribe({
      formState: { values: true },
      callback: ({ values }) => {
        try {
          localStorage.setItem(draftKey(userId), JSON.stringify({ ...values, photos: undefined }));
        } catch {
          /* storage full: the draft is a convenience only */
        }
      },
    });
  }, [form, userId, edit]);

  // move focus to the new step's heading so keyboard and screen-reader users land on it
  useEffect(() => {
    headingRef.current?.focus();
  }, [step]);

  async function next() {
    setError(null);
    const ok = await trigger(VEHICLE_STEPS[step].fields as unknown as (keyof Values)[], { shouldFocus: true });
    if (!ok) return;
    const n = Math.min(step + 1, VEHICLE_STEPS.length - 1);
    setStep(n);
    setReached((r) => Math.max(r, n));
  }

  async function addPhotos(files: FileList | File[]) {
    const current = getValues("photos");
    const room = MAX_PHOTOS - current.length;
    const list = Array.from(files);
    const problems: string[] = [];
    if (list.length > room) problems.push(`You can add ${room} more photo${room === 1 ? "" : "s"} (${MAX_PHOTOS} at most).`);
    setPhotoBusy(true);
    const added: string[] = [];
    for (const f of list.slice(0, Math.max(0, room))) {
      try {
        added.push(await resizePhoto(f));
      } catch (e) {
        problems.push((e as Error).message);
      }
    }
    setPhotoBusy(false);
    setPhotoErrors(problems);
    if (added.length) setValue("photos", [...current, ...added], { shouldValidate: true });
  }

  async function onSubmit(data: Vehicle) {
    setError(null);
    try {
      let outcome: Outcome = "created";
      if (edit) {
        const res = await api<{ review: boolean }>(`/vehicles/${encodeURIComponent(edit.id)}`, { method: "PUT", json: data });
        outcome = edit.status === "REJECTED" ? "resubmitted" : res.review ? "review" : "saved";
      } else {
        await api("/vehicles", { method: "POST", json: data });
        localStorage.removeItem(draftKey(userId));
      }
      void qc.invalidateQueries({ queryKey: ["dealer"] });
      void qc.invalidateQueries({ queryKey: ["dash"] });
      setDone({ title: summaryTitle(), outcome });
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Something went wrong. Please try again.");
    }
  }

  function startOver() {
    reset(EMPTY);
    localStorage.removeItem(draftKey(userId));
    setStep(0);
    setReached(0);
    setDone(null);
    setError(null);
    setPhotoErrors([]);
  }

  const brandName = brands.data?.find((b) => b.id === brandId)?.name;
  const modelName = models.data?.find((m) => m.id === modelId)?.name;
  const variant = variants.data?.find((v) => v.id === variantId);
  const cityName = cities.data?.find((c) => c.id === cityId)?.name;
  function summaryTitle() {
    const v = getValues();
    return [v.year, brandName, modelName, variant?.name].filter(Boolean).join(" ");
  }

  // (a full plan blocks adding, but not the "submitted" screen for the car that filled it)
  if (blocked && !done) return blocked;

  if (done) {
    const DONE: Record<Outcome, { title: string; text: string }> = {
      created: { title: "Submitted for approval", text: "Our team checks every new car before it goes live, usually within a working day. You'll see it in My cars as “Pending approval” until then." },
      resubmitted: { title: "Resubmitted for approval", text: "Thanks for fixing it. Our team will look at it again, usually within a working day." },
      review: { title: "Changes saved: back in review", text: "You changed more than the price, finance options or description, so our team checks the car again. It's hidden from buyers until it's approved." },
      saved: { title: "Changes saved", text: edit?.status === "PENDING_APPROVAL" ? "The car is still waiting for approval." : "Buyers see the changes right away." },
    };
    const msg = DONE[done.outcome];
    return (
      <Panel title={msg.title}>
        <div role="status" className="space-y-4 p-6">
          <CheckCircle2 className="h-10 w-10 text-success" aria-hidden />
          <div>
            <p className="text-lg font-semibold">{done.title}</p>
            <p className="mt-1 text-sm text-muted">{msg.text}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/dashboard/listings" className={buttonClass("primary")}>Go to my cars</Link>
            {!edit && <Button variant="outline" onClick={startOver}>Add another car</Button>}
          </div>
        </div>
      </Panel>
    );
  }

  const id = (name: string) => `${uid}-${name}`;
  const current = VEHICLE_STEPS[step];
  // A failed final check (e.g. a draft restored with a now-invalid value) opens the first step that needs fixing.
  const onInvalid = (errs: Partial<Record<string, unknown>>) => {
    const first = VEHICLE_STEPS.findIndex((s) => s.fields.some((f) => f in errs));
    if (first >= 0) setStep(first);
    setError("Some details need fixing. They're highlighted on this step.");
  };

  return (
    <form onSubmit={handleSubmit(onSubmit, onInvalid)} noValidate className="space-y-6">
      {edit?.status === "REJECTED" && (
        <Alert>
          <strong>Sent back by our team:</strong> {edit.rejectionReason || "no reason given"}. Fix what&apos;s needed, then resubmit it on the last step.
        </Alert>
      )}
      {(edit?.status === "LIVE" || edit?.status === "BOOKED") && (
        <Alert tone="info">Changing the price, finance options or description keeps the car live. Any other change sends it back to our team for a quick check, and it&apos;s hidden from buyers until approved.</Alert>
      )}
      <Stepper step={step} reached={reached} onGo={setStep} />

      <div className="rounded-xl border border-border bg-surface">
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
          <h2 ref={headingRef} tabIndex={-1} className="font-semibold outline-none">
            Step {step + 1} of {VEHICLE_STEPS.length} · {current.title}
          </h2>
          {listingsLeft !== undefined && <span className="text-xs text-muted">{listingsLeft} listing{listingsLeft === 1 ? "" : "s"} left on your plan</span>}
        </div>

        <div className="p-5">
          {/* 1 · Car */}
          {current.key === "car" && (
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id={id("brand")} label="Make" error={errors.brandId?.message}>
                <Controller
                  control={control}
                  name="brandId"
                  render={({ field }) => (
                    <Dropdown
                      label="Make"
                      searchable
                      placeholder="Choose the make"
                      value={field.value}
                      onChange={(v) => {
                        field.onChange(v);
                        setValue("modelId", "");
                        setValue("variantId", "");
                      }}
                      options={brands.data?.map((b) => ({ value: b.id, label: b.name })) ?? []}
                    />
                  )}
                />
              </Field>
              <Field id={id("model")} label="Model" error={errors.modelId?.message}>
                <Controller
                  control={control}
                  name="modelId"
                  render={({ field }) => (
                    <Dropdown
                      label="Model"
                      searchable
                      disabled={!brandId}
                      placeholder={brandId ? "Choose the model" : "Choose the make first"}
                      value={field.value}
                      onChange={(v) => {
                        field.onChange(v);
                        setValue("variantId", "");
                      }}
                      options={models.data?.map((m) => ({ value: m.id, label: m.name })) ?? []}
                    />
                  )}
                />
              </Field>
              <Field id={id("variant")} label="Variant" error={errors.variantId?.message} hint={variant ? `${titleCase(variant.fuelType)} · ${titleCase(variant.transmission)}` : undefined}>
                <Controller
                  control={control}
                  name="variantId"
                  render={({ field }) => (
                    <Dropdown
                      label="Variant"
                      disabled={!modelId}
                      placeholder={modelId ? "Choose the variant" : "Choose the model first"}
                      value={field.value}
                      onChange={field.onChange}
                      options={variants.data?.map((v) => ({ value: v.id, label: `${v.name} (${titleCase(v.fuelType)}, ${titleCase(v.transmission)})` })) ?? []}
                    />
                  )}
                />
              </Field>
              <Field id={id("year")} label="Year of registration" error={errors.year?.message}>
                <Controller
                  control={control}
                  name="year"
                  render={({ field }) => (
                    <Dropdown label="Year of registration" placeholder="Choose the year" value={field.value ? String(field.value) : ""} onChange={(v) => field.onChange(Number(v))} options={YEARS.map((y) => ({ value: y, label: y }))} />
                  )}
                />
              </Field>
              <Field id={id("reg")} label="Registration number" error={errors.registration?.message} hint="Only our team and you see this. Buyers see the RTO code only.">
                <PlateInput id={id("reg")} placeholder="TN 38 AB 1234" maxLength={14} invalid={!!errors.registration} aria-invalid={!!errors.registration || undefined} {...register("registration")} />
              </Field>
              <Field id={id("city")} label="Where is the car?" error={errors.cityId?.message}>
                <Controller
                  control={control}
                  name="cityId"
                  render={({ field }) => (
                    <Dropdown label="City" searchable placeholder="Choose the city" value={field.value} onChange={field.onChange} options={cities.data?.map((c) => ({ value: c.id, label: c.name })) ?? []} />
                  )}
                />
              </Field>
            </div>
          )}

          {/* 2 · Condition */}
          {current.key === "condition" && (
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id={id("km")} label="Kilometres driven" error={errors.kmDriven?.message} hint="As shown on the odometer.">
                <Controller control={control} name="kmDriven" render={({ field }) => <NumberField label="Kilometres driven" unit="km" step={1000} max={999999} placeholder="32,000" value={field.value} onChange={field.onChange} />} />
              </Field>
              <fieldset>
                <legend className="mb-1.5 block text-sm font-medium">Number of owners</legend>
                <Controller
                  control={control}
                  name="ownerCount"
                  render={({ field }) => (
                    <div className="flex flex-wrap gap-2">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <label
                          key={n}
                          className={cn(
                            "cursor-pointer rounded-full border px-3.5 py-2 text-sm transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent",
                            field.value === n ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground/40",
                          )}
                        >
                          <input type="radio" name={field.name} className="sr-only" checked={field.value === n} onChange={() => field.onChange(n)} />
                          {n === 5 ? "5th or later" : ownerLabel(n)}
                        </label>
                      ))}
                    </div>
                  )}
                />
                <FieldError message={errors.ownerCount?.message} />
              </fieldset>
              <Field id={id("colour")} label="Colour" error={errors.colour?.message}>
                <Input id={id("colour")} list={id("colours")} placeholder="e.g. Pearl White" aria-invalid={!!errors.colour} {...register("colour")} />
                <datalist id={id("colours")}>{COLOURS.map((c) => <option key={c} value={c} />)}</datalist>
              </Field>
              <Field id={id("ins")} label="Insurance valid until (optional)" error={errors.insuranceValidUntil?.message}>
                <Input id={id("ins")} type="date" {...register("insuranceValidUntil")} />
              </Field>
            </div>
          )}

          {/* 3 · Price */}
          {current.key === "price" && (
            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                id={id("price")}
                label="Asking price"
                error={errors.expectedPrice?.message}
                hint={price ? `${formatPriceShort(price)} · EMI from ${formatINR(Math.round(emi(price * 0.8, 10.5, 60)))}/month (20% down, 10.5%, 5 years)` : undefined}
              >
                <Controller control={control} name="expectedPrice" render={({ field }) => <NumberField label="Asking price" unit="₹" step={5000} placeholder="5,85,000" value={field.value} onChange={field.onChange} />} />
              </Field>
              <div className="space-y-3 sm:row-span-2">
                <Controller control={control} name="isNegotiable" render={({ field }) => <Toggle checked={field.value} onChange={field.onChange} label="Price is negotiable" hint="Buyers see a “Negotiable” tag." />} />
                <Controller control={control} name="emiAvailable" render={({ field }) => <Toggle checked={field.value} onChange={field.onChange} label="Finance available" hint="Shows the EMI calculator and loan enquiry on the car page." />} />
              </div>
            </div>
          )}

          {/* 4 · Photos */}
          {current.key === "photos" && (
            <div className="space-y-4">
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (e.dataTransfer.files.length) void addPhotos(e.dataTransfer.files);
                }}
                className={cn("flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-8 text-center", errors.photos ? "border-danger" : "border-border")}
              >
                <ImagePlus className="h-8 w-8 text-muted" aria-hidden />
                <p className="text-sm font-medium">Drag photos here, or</p>
                <Button type="button" variant="outline" size="sm" loading={photoBusy} disabled={photos.length >= MAX_PHOTOS} onClick={() => fileRef.current?.click()}>
                  Choose photos
                </Button>
                <input
                  ref={fileRef}
                  type="file"
                  accept={ACCEPTED_PHOTO_TYPES.join(",")}
                  multiple
                  className="sr-only"
                  aria-label="Choose photos"
                  onChange={(e) => {
                    if (e.target.files?.length) void addPhotos(e.target.files);
                    e.target.value = "";
                  }}
                />
                <p className="text-xs text-muted">JPG, PNG or WebP · up to {MAX_PHOTOS} photos · {photos.length}/{MAX_PHOTOS} added</p>
              </div>
              <FieldError message={errors.photos?.message} />
              {photoErrors.length > 0 && <Alert>{photoErrors.join(" ")}</Alert>}
              {photos.length > 0 && (
                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {photos.map((src, i) => (
                    <li key={src.slice(-40) + i} className="group relative overflow-hidden rounded-xl border border-border">
                      {/* eslint-disable-next-line @next/next/no-img-element -- local preview of a just-picked photo */}
                      <img src={src} alt={`Photo ${i + 1}${i === 0 ? " (cover)" : ""}`} className="aspect-[4/3] w-full object-cover" />
                      {i === 0 && <span className="absolute left-2 top-2 rounded-full bg-foreground px-2 py-0.5 text-[11px] font-bold text-background">Cover</span>}
                      <div className="absolute inset-x-2 bottom-2 flex justify-end gap-1.5">
                        {i > 0 && (
                          <button type="button" onClick={() => setValue("photos", [src, ...photos.filter((_, j) => j !== i)], { shouldValidate: true })} className="inline-flex items-center gap-1 rounded-full bg-surface/95 px-2 py-1 text-[11px] font-semibold shadow">
                            <Star className="h-3 w-3" aria-hidden />Make cover
                          </button>
                        )}
                        <button type="button" onClick={() => setValue("photos", photos.filter((_, j) => j !== i), { shouldValidate: true })} className="grid h-6 w-6 place-items-center rounded-full bg-surface/95 text-danger shadow" aria-label={`Remove photo ${i + 1}`}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              <ul className="list-disc space-y-1 pl-5 text-xs text-muted">
                <li>Start with a front three-quarter shot in daylight; it becomes the cover.</li>
                <li>Add the side, rear, interior, dashboard (odometer visible) and engine bay.</li>
                <li>Photos are resized before upload, and location data is removed.</li>
              </ul>
            </div>
          )}

          {/* 5 · Review */}
          {current.key === "review" && (
            <div className="space-y-6">
              <Field id={id("desc")} label="Description (optional)" error={errors.description?.message} hint={`${description.length}/2000 · Service history, new tyres, accessories, reason for sale…`}>
                <textarea
                  id={id("desc")}
                  rows={5}
                  maxLength={2000}
                  placeholder="Well maintained, single owner, full service history at the authorised workshop…"
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-slate-400 focus:border-brand focus:outline-none"
                  {...register("description")}
                />
              </Field>
              <Review
                rows={[
                  { step: 0, label: "Car", value: summaryTitle() || "—" },
                  { step: 0, label: "Fuel and gearbox", value: variant ? `${titleCase(variant.fuelType)} · ${titleCase(variant.transmission)}` : "—" },
                  { step: 0, label: "Registration", value: getValues("registration") ? formatRegistration(getValues("registration")) : "—" },
                  { step: 0, label: "City", value: cityName ?? "—" },
                  { step: 1, label: "Kilometres", value: getValues("kmDriven") != null ? formatKm(getValues("kmDriven")) : "—" },
                  { step: 1, label: "Owners", value: getValues("ownerCount") ? ownerLabel(getValues("ownerCount")) : "—" },
                  { step: 1, label: "Colour", value: getValues("colour") || "—" },
                  { step: 1, label: "Insurance until", value: getValues("insuranceValidUntil") || "Not given" },
                  { step: 2, label: "Price", value: price ? `${formatPriceShort(price)}${getValues("isNegotiable") ? " · negotiable" : ""}${getValues("emiAvailable") ? " · finance available" : ""}` : "—" },
                  { step: 3, label: "Photos", value: `${photos.length} photo${photos.length === 1 ? "" : "s"}` },
                ]}
                onEdit={setStep}
              />
              {!edit || edit.status === "REJECTED" ? (
                <p className="text-xs text-muted">When you submit, the car goes to our team for approval. It isn&apos;t shown to buyers until it&apos;s approved.</p>
              ) : goesBackToReview ? (
                <Alert tone="info">You changed more than the price, finance options or description, so saving sends this car back for review. It&apos;s hidden from buyers until it&apos;s approved.</Alert>
              ) : null}
            </div>
          )}
        </div>
      </div>

      {error && <Alert>{error}</Alert>}

      <div className="flex flex-wrap items-center justify-between gap-3">
        {step > 0 ? (
          <Button type="button" variant="outline" onClick={() => setStep(step - 1)}><ArrowLeft className="h-4 w-4" aria-hidden />Back</Button>
        ) : (
          <Link href="/dashboard/listings" className={buttonClass("ghost")}>Cancel</Link>
        )}
        <div className="flex flex-wrap gap-2">
          {/* editing: every step already has values, so the car can be saved from any step */}
          {(edit || step === VEHICLE_STEPS.length - 1) && (
            <Button type="submit" variant={step < VEHICLE_STEPS.length - 1 ? "outline" : "primary"} loading={isSubmitting} disabled={photoBusy}>
              {!edit ? "Submit for approval" : edit.status === "REJECTED" ? "Resubmit for approval" : goesBackToReview ? "Save and send for review" : "Save changes"}
            </Button>
          )}
          {step < VEHICLE_STEPS.length - 1 && <Button type="button" onClick={next} disabled={photoBusy}>Continue<ArrowRight className="h-4 w-4" aria-hidden /></Button>}
        </div>
      </div>
      {!edit && <p className="text-xs text-muted">Your details are saved as a draft in this browser as you go (photos aren&apos;t, so add them again if you come back later).</p>}
    </form>
  );
}

function Review({ rows, onEdit }: { rows: { step: number; label: string; value: string }[]; onEdit: (step: number) => void }) {
  return (
    <dl className="divide-y divide-border rounded-xl border border-border text-sm">
      {rows.map((r) => (
        <div key={r.label} className="flex items-center gap-4 px-4 py-2.5">
          <dt className="w-36 shrink-0 text-muted">{r.label}</dt>
          <dd className="min-w-0 flex-1 truncate font-medium">{r.value}</dd>
          <button type="button" onClick={() => onEdit(r.step)} className="text-xs font-semibold text-accent-hover hover:underline" aria-label={`Edit ${r.label.toLowerCase()}`}>Edit</button>
        </div>
      ))}
    </dl>
  );
}
