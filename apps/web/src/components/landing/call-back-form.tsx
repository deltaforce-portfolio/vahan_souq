"use client";
/**
 * Call-back half of the landing page's booking section. Same request and validation as the job card
 * (useServiceRequest), laid out as service tiles and boxed fields.
 */
import { ArrowRight, Check } from "lucide-react";
import { Suspense } from "react";
import type { ServiceId } from "@/lib/schemas/service-request";
import { cn } from "@/lib/utils/format";
import { ALL_SERVICES_LIVE, isServiceOpen } from "@/lib/config/launch";
import { DEFAULT_SERVICE, IQ_FEE } from "./content";
import { PlateInput } from "./plate";
import { FromUrl, useServiceRequest } from "./request-form";

/** The services as short two-line tiles. Typed as a Record so a new service cannot be left out. */
const TILES: Record<ServiceId, [title: string, detail: string]> = {
  PDI_NEW: ["PDI", "New car"],
  PDI_USED: ["PDI", "Used car"],
  IQ_CERTIFICATION: ["IQ Certification", `${IQ_FEE} + GST`],
  SELL_CAR: ["Sell my car", "Single listing"],
  LOAN_NEW: ["Car loan", "New car"],
  LOAN_USED: ["Car loan", "Used car"],
  INSURANCE_NEW: ["Insurance", "New policy"],
  INSURANCE_RENEWAL: ["Insurance", "Renewal"],
};

const box = "rounded-2xl border border-transparent bg-background transition-colors focus-within:border-foreground has-[[aria-invalid=true]]:border-danger";
const input = "no-focus-ring h-12 w-full min-w-0 bg-transparent text-base outline-none placeholder:text-muted/60";

function Field({ id, label, error, children, className }: { id: string; label: string; error?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("min-w-0", className)}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
      {children}
      {error && <p id={`${id}-err`} className="mt-1.5 text-xs text-danger">{error}</p>}
    </div>
  );
}

export function CallBackForm() {
  const { register, submit, errors, isSubmitting, service, pickService, pickReg, done, setDone, error } = useServiceRequest(DEFAULT_SERVICE);

  if (done) {
    return (
      <div role="status" className="flex h-full min-h-80 flex-col items-start justify-center">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-foreground text-background"><Check className="h-6 w-6" aria-hidden /></span>
        <p className="mt-6 text-3xl font-medium tracking-[-0.03em]">{done.duplicate ? "We already have your request." : "Request received."}</p>
        <p className="mt-3 max-w-md text-muted">
          {done.service}. Our team will call you on +91 {done.phone} to confirm the details.
        </p>
        <button type="button" onClick={() => setDone(null)} className="mt-6 inline-flex h-11 items-center rounded-full border border-foreground/20 px-5 text-sm font-semibold transition-colors hover:border-foreground">
          Send another request
        </button>
      </div>
    );
  }

  const aria = (id: string, invalid: boolean) => ({ id, "aria-invalid": invalid, "aria-describedby": invalid ? `${id}-err` : undefined });

  return (
    <form onSubmit={submit} noValidate>
      <Suspense fallback={null}>
        <FromUrl onService={pickService} onReg={pickReg} />
      </Suspense>
      <h3 className="text-2xl font-medium tracking-[-0.02em]">Get a call back</h3>
      <p className="mt-1 text-sm text-muted">Tell us what you need and we call you to confirm.</p>

      <fieldset className="mt-5 min-w-0">
        <legend className="mb-1.5 text-sm font-medium">What do you need?</legend>
        <div className={cn("grid grid-cols-2 gap-2", ALL_SERVICES_LIVE && "sm:grid-cols-4")}>
          {(Object.keys(TILES) as ServiceId[]).filter(isServiceOpen).map((id) => {
            const on = service === id;
            return (
              <label
                key={id}
                className={cn(
                  "relative cursor-pointer rounded-2xl px-3.5 py-2.5 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent",
                  on ? "bg-foreground text-background" : "bg-background hover:bg-panel",
                )}
              >
                <input type="radio" value={id} className="sr-only" {...register("service")} />
                <span className="block text-sm font-semibold leading-snug">{TILES[id][0]} </span>
                <span className={cn("block text-[13px]", on ? "opacity-75" : "text-muted")}>{TILES[id][1]}</span>
              </label>
            );
          })}
        </div>
        {errors.service && <p className="mt-1.5 text-xs text-danger">{errors.service.message}</p>}
      </fieldset>

      <div className="mt-5 grid grid-cols-6 gap-x-2.5 gap-y-4 sm:gap-x-4">
        <Field id="cb-name" label="Your name" error={errors.name?.message} className="col-span-6 sm:col-span-3">
          <div className={cn(box, "px-4")}>
            <input {...aria("cb-name", !!errors.name)} autoComplete="name" className={input} {...register("name")} />
          </div>
        </Field>
        <Field id="cb-phone" label="Mobile" error={errors.phone?.message} className="col-span-6 min-[360px]:col-span-4 sm:col-span-3">
          <div className={cn(box, "flex items-center gap-2 pl-4 pr-2")}>
            <span className="text-muted" aria-hidden>+91</span>
            <input {...aria("cb-phone", !!errors.phone)} type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="98765 43210" className={input} {...register("phone")} />
          </div>
        </Field>
        <Field id="cb-pincode" label="Pincode" error={errors.pincode?.message} className="col-span-6 min-[360px]:col-span-2">
          <div className={cn(box, "px-4 max-sm:px-3")}>
            <input {...aria("cb-pincode", !!errors.pincode)} inputMode="numeric" autoComplete="postal-code" maxLength={6} placeholder="641001" className={input} {...register("pincode")} />
          </div>
        </Field>
        <Field id="cb-reg" label="Number plate (optional)" error={errors.registration?.message} className="col-span-6 sm:col-span-4">
          <PlateInput {...aria("cb-reg", !!errors.registration)} placeholder="TN 38 AB 1234" maxLength={14} invalid={!!errors.registration} {...register("registration")} />
        </Field>
      </div>

      {error && <p role="alert" className="mt-5 rounded-2xl bg-red-50 px-4 py-3 text-sm text-danger">{error}</p>}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row-reverse sm:items-center sm:justify-between sm:gap-6">
        <button
          type="submit"
          disabled={isSubmitting}
          className="group inline-flex h-14 shrink-0 items-center justify-between gap-6 rounded-full bg-foreground pl-6 pr-1.5 font-semibold text-background transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {isSubmitting ? "Sending…" : "Request a call"}
          <span className="grid h-11 w-11 place-items-center rounded-full bg-background/15 transition-transform group-hover:translate-x-0.5"><ArrowRight className="h-5 w-5" aria-hidden /></span>
        </button>
        <p className="text-xs text-muted max-sm:text-center">Your number is used only for this request.</p>
      </div>
    </form>
  );
}
