"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { api, ApiError } from "@/lib/api/api";
import { cn } from "@/lib/utils/format";
import { SERVICES, formatRegistration, isServiceId, serviceRequestSchema, type ServiceId, type ServiceRequest, type ServiceRequestInput } from "@/lib/schemas/service-request";
import { isServiceOpen } from "@/lib/config/launch";
import { DEFAULT_SERVICE } from "./content";
import { PlateInput } from "./plate";

const line =
  "h-12 w-full border-0 border-b-2 border-foreground/15 bg-transparent px-0 text-lg outline-none transition-colors placeholder:text-muted/50 focus:border-foreground aria-[invalid=true]:border-danger";
/** Below lg, `boxed` forms use filled boxes instead of ruled lines. */
const boxedLine = "max-lg:rounded-2xl max-lg:border max-lg:border-transparent max-lg:bg-background max-lg:px-4 max-lg:text-base max-lg:focus:border-foreground max-lg:aria-[invalid=true]:border-danger";
const tag = "font-mono text-xs uppercase tracking-[0.18em] text-muted";

function Row({ id, label, n, error, children, className }: { id: string; label: string; n?: React.ReactNode; error?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={id} className={tag}>{n}{label}</label>
      {children}
      {error && <p id={`${id}-err`} className="mt-1.5 text-xs text-danger">{error}</p>}
    </div>
  );
}

/** Reads ?service= and ?reg= so the hero plate and the service links open the card pre-filled. */
export function FromUrl({ onService, onReg }: { onService: (s: ServiceId) => void; onReg: (r: string) => void }) {
  const sp = useSearchParams();
  const service = sp.get("service");
  const reg = sp.get("reg");
  useEffect(() => {
    if (isServiceId(service)) onService(service);
  }, [service, onService]);
  useEffect(() => {
    if (reg) onReg(formatRegistration(reg.slice(0, 14)));
  }, [reg, onReg]);
  return null;
}

/** State and submit logic of the call-back request, shared by the job card and the landing page's booking section. */
export function useServiceRequest(firstService: ServiceId, services?: readonly ServiceId[]) {
  const [done, setDone] = useState<{ phone: string; duplicate: boolean; service: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, setValue, reset, control, formState } = useForm<ServiceRequestInput, unknown, ServiceRequest>({
    resolver: zodResolver(serviceRequestSchema),
    defaultValues: { service: firstService, name: "", phone: "", pincode: "", registration: "" },
  });
  const { errors, isSubmitting } = formState;
  const service = useWatch({ control, name: "service" });
  // Stable callbacks: the URL only fills a field when the URL changes, never over what the user typed or picked.
  const pickService = useCallback((s: ServiceId) => {
    if (isServiceOpen(s) && (!services || services.includes(s))) setValue("service", s);
  }, [setValue, services]);
  const pickReg = useCallback((r: string) => setValue("registration", r), [setValue]);

  async function onSubmit(data: ServiceRequest) {
    setError(null);
    try {
      const res = await api<{ requestId: string; duplicate: boolean }>("/public/service-requests", { method: "POST", json: data });
      setDone({ phone: data.phone.replace(/^\+91/, ""), duplicate: res.duplicate, service: SERVICES.find((s) => s.id === data.service)?.label ?? "" });
      reset({ service: data.service, name: "", phone: "", pincode: "", registration: "" });
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Something went wrong. Please try again.");
    }
  }

  return { register, submit: handleSubmit(onSubmit), errors, isSubmitting, service, pickService, pickReg, done, setDone, error };
}

/**
 * The "job card" call-back form. Pass `services` to offer only some services (the loan and insurance pages
 * show only theirs, in that order, the first one selected); `title` names the card in its header strip. `boxed`
 * gives it filled fields and full-width service tiles on phones and tablets.
 */
export function RequestForm({ services, title = "Job card", boxed }: { services?: readonly ServiceId[]; title?: string; boxed?: boolean } = {}) {
  const options = services ? services.flatMap((id) => SERVICES.filter((s) => s.id === id)) : SERVICES.filter((s) => isServiceOpen(s.id));
  const { register, submit, errors, isSubmitting, service, pickService, pickReg, done, setDone, error } = useServiceRequest(services ? options[0].id : DEFAULT_SERVICE, services);

  const field = cn(line, boxed && boxedLine, boxed && "max-lg:mt-2");
  const num = (n: string) => <span className={cn(boxed && "max-lg:hidden")}>{n} · </span>;

  return (
    <div className="relative rounded-[1.75rem] bg-surface">
      {/* card header, like the top strip of a workshop job card */}
      <div className="flex items-center justify-between border-b border-dashed border-foreground/20 px-6 py-4 sm:px-8">
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em]">{title}</span>
        <span className={tag}>{done ? "Submitted" : "Draft"}</span>
      </div>

      {done ? (
        <div role="status" className="px-6 py-10 sm:px-8">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-success">{done.duplicate ? "Already on file" : "Received"}</p>
          <p className="mt-3 text-3xl font-medium tracking-[-0.03em]">{done.service}</p>
          <p className="mt-3 text-muted">Our team will call you on +91 {done.phone} to confirm the details.</p>
          <button type="button" onClick={() => setDone(null)} className="mt-8 font-mono text-xs uppercase tracking-[0.18em] underline underline-offset-4">
            New job card
          </button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className={cn("grid gap-7 px-6 py-7 sm:px-8", boxed && "max-lg:gap-5 max-sm:px-5 max-lg:py-6")}>
          <Suspense fallback={null}>
            <FromUrl onService={pickService} onReg={pickReg} />
          </Suspense>

          <fieldset>
            <legend className={tag}>{num("01")}Service</legend>
            <div className={cn("mt-3 flex flex-wrap gap-2", boxed && "max-lg:grid max-lg:grid-cols-1 sm:max-lg:grid-cols-2")}>
              {options.map((s) => (
                <label
                  key={s.id}
                  className={cn(
                    "cursor-pointer rounded-full border px-3.5 py-2 text-sm transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent",
                    boxed && "max-lg:flex max-lg:min-h-12 max-lg:items-center max-lg:rounded-2xl max-lg:px-4 max-lg:font-medium",
                    service === s.id ? "border-foreground bg-foreground text-white" : "border-foreground/15 hover:border-foreground/40",
                  )}
                >
                  <input type="radio" value={s.id} className="sr-only" {...register("service")} />
                  {s.label}
                </label>
              ))}
            </div>
            {errors.service && <p className="mt-1.5 text-xs text-danger">{errors.service.message}</p>}
          </fieldset>

          <div className={cn("grid gap-7 sm:grid-cols-2", boxed && "max-lg:gap-x-3 max-lg:gap-y-5 min-[360px]:max-sm:grid-cols-[1fr_7rem]")}>
            <Row id="jc-name" n={num("02")} label="Your name" className={cn(boxed && "min-[360px]:max-sm:col-span-2")} error={errors.name?.message}>
              <input id="jc-name" autoComplete="name" className={field} aria-invalid={!!errors.name} aria-describedby={errors.name ? "jc-name-err" : undefined} {...register("name")} />
            </Row>
            <Row id="jc-phone" n={num("03")} label="Mobile" error={errors.phone?.message}>
              <input id="jc-phone" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="98765 43210" className={field} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? "jc-phone-err" : undefined} {...register("phone")} />
            </Row>
            <Row id="jc-pincode" n={num("04")} label="Pincode" error={errors.pincode?.message}>
              <input id="jc-pincode" inputMode="numeric" autoComplete="postal-code" maxLength={6} className={cn(field, "font-mono tracking-[0.2em]", boxed && "max-sm:tracking-[0.05em]")} aria-invalid={!!errors.pincode} aria-describedby={errors.pincode ? "jc-pincode-err" : undefined} {...register("pincode")} />
            </Row>
            <Row id="jc-reg" n={num("05")} label="Number plate (optional)" className={cn(boxed && "min-[360px]:max-sm:col-span-2")} error={errors.registration?.message}>
              <PlateInput id="jc-reg" className="mt-2" placeholder="TN 38 AB 1234" maxLength={14} invalid={!!errors.registration} aria-invalid={!!errors.registration || undefined} aria-describedby={errors.registration ? "jc-reg-err" : undefined} {...register("registration")} />
            </Row>
          </div>

          {error && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-danger">{error}</p>}

          <div className="flex flex-col gap-4 border-t border-dashed border-foreground/20 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-xs text-xs text-muted">We call you back to confirm. Your number is used only for this request.</p>
            <button
              type="submit"
              disabled={isSubmitting}
              className="group inline-flex h-14 items-center justify-between gap-6 rounded-full bg-accent pl-6 pr-1.5 font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
            >
              {isSubmitting ? "Sending…" : "Send job card"}
              <span className="grid h-11 w-11 place-items-center rounded-full bg-white/15 transition-transform group-hover:translate-x-0.5"><ArrowRight className="h-5 w-5" aria-hidden /></span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
