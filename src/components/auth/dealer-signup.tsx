"use client";
/**
 * Dealer sign-up, on the same two-part pass as the login page. The stub shows a live registration card
 * that fills in as the dealer types, stamped PENDING KYC (the real status of a new dealer account),
 * and the full journey from sign-up to going live. The sign-up flow itself is unchanged.
 */
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { ArrowLeft } from "lucide-react";
import { api, ApiError } from "@/lib/api/api";
import { useAuth } from "@/lib/store/auth-store";
import { useCities } from "@/lib/api/queries";
import type { SessionUser } from "@/lib/types";
import { cn } from "@/lib/utils/format";
import { FloatField, FormError, OtpInput, PasswordField, PrimaryButton, StrengthMeter } from "./fields";
import { Heading } from "./login-form";
import { Pass, RuledTabs, StubSteps, mono } from "./pass";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name"),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
  otpCode: z.string().regex(/^\d{6}$/, "Enter the 6-digit code"),
  email: z.union([z.literal(""), z.email("Enter a valid email")]),
  password: z.string().regex(/^(?=.*[A-Za-z])(?=.*\d).{8,72}$/, "At least 8 characters, with letters and numbers"),
  businessName: z.string().trim().min(2, "Enter your showroom name"),
  gstNumber: z.union([z.literal(""), z.string().regex(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/, "Enter a valid 15-character GSTIN")]),
  cityId: z.string().min(1, "Choose your city"),
  address: z.string().max(500),
});
type Form = z.infer<typeof schema>;

const STEPS = [
  { title: "Your details", short: "01 · You", fields: ["name", "phone", "otpCode", "email", "password"] as const },
  { title: "Showroom", short: "02 · Showroom", fields: ["businessName", "gstNumber", "cityId", "address"] as const },
  { title: "Review", short: "03 · Review", fields: [] as const },
];

/** The whole journey on the stub: the three sign-up steps, then what happens after. */
const JOURNEY = [
  { label: "Your details" },
  { label: "Showroom" },
  { label: "Review & create account" },
  { label: "Upload KYC", note: "GST certificate, trade licence, ID proof" },
  { label: "Verification", note: "Our team checks your documents" },
  { label: "Go live", note: "Choose a plan, add cars, get enquiries" },
];

const EMPTY: Form = { name: "", phone: "", otpCode: "", email: "", password: "", businessName: "", gstNumber: "", address: "", cityId: "" };

const pretty = (d: string) => d.replace(/(\d{5})(\d{0,5})/, "$1 $2").trim();

/** One row of the registration card on the stub. */
function CardRow({ label, value, placeholder }: { label: string; value?: string; placeholder: string }) {
  return (
    <div className="flex items-baseline gap-3 border-t border-white/10 py-2.5">
      <dt className={cn(mono, "w-20 shrink-0 text-[10px] text-white/40")}>{label}</dt>
      <dd className={cn("min-w-0 flex-1 truncate font-mono text-sm", value ? "text-white" : "text-white/25")}>{value || placeholder}</dd>
    </div>
  );
}

export function DealerSignup() {
  const router = useRouter();
  const setSession = useAuth((s) => s.setSession);
  const cities = useCities();
  const [step, setStep] = useState(0);
  const [otpSent, setOtpSent] = useState(false);
  const [devCode, setDevCode] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, getValues, setValue, control, trigger, formState } = useForm<Form>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: EMPTY,
  });
  const v = { ...EMPTY, ...useWatch({ control }) } as Form;
  const err = formState.errors;

  async function sendOtp() {
    setError(null);
    if (!(await trigger("phone"))) return;
    setSending(true);
    try {
      const r = await api<{ devCode?: string }>("/auth/otp/request", { method: "POST", json: { phone: `+91${getValues("phone")}`, purpose: "SIGNUP" } });
      setOtpSent(true);
      setDevCode(r.devCode ?? null);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not send the code");
    } finally {
      setSending(false);
    }
  }

  async function nextStep() {
    setError(null);
    if (step === 0 && !otpSent) return setError("Verify your mobile number first: tap “Send code”.");
    const ok = await trigger([...STEPS[step].fields]);
    if (ok) setStep((s) => s + 1);
  }

  async function onSubmit(values: Form) {
    setError(null);
    if (!agree) return setError("Please accept the dealer terms to continue.");
    try {
      const res = await api<{ session: { accessToken: string; user: SessionUser } }>("/dealers/register", {
        method: "POST",
        json: { ...values, phone: `+91${values.phone}`, email: values.email || undefined, gstNumber: values.gstNumber || undefined, address: values.address || undefined },
      });
      setSession(res.session.accessToken, res.session.user);
      router.push("/dashboard");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Registration failed. Please try again.");
    }
  }

  const city = cities.data?.find((c) => c.id === v.cityId)?.name;
  const mobile = v.phone ? `+91 ${pretty(v.phone)}${otpSent && v.otpCode.length === 6 ? " ✓" : ""}` : "";

  const stub = (
    <>
      <div className={cn(mono, "flex items-center justify-between text-white/50")}>
        <span>Dealer registration</span>
        <span>Form VS / DLR</span>
      </div>

      {/* live registration card */}
      <div className="relative mt-8 lg:mt-12">
        <p className={cn(mono, "text-white/40")}>Showroom</p>
        <p className={cn("mt-2 break-words text-[clamp(1.7rem,3vw,2.4rem)] font-medium leading-[1.05] tracking-[-0.03em]", !v.businessName && "text-white/25")} aria-live="polite">
          {v.businessName || "Your showroom"}
        </p>
        <dl className="mt-6">
          <CardRow label="Owner" value={v.name} placeholder="—" />
          <CardRow label="Mobile" value={mobile} placeholder="+91 ····· ·····" />
          <CardRow label="City" value={city} placeholder="—" />
          <CardRow label="GSTIN" value={v.gstNumber} placeholder="add later" />
        </dl>
        {/* status stamp: every new dealer account starts as PENDING KYC */}
        <div className="stamp pointer-events-none absolute -top-3 right-0 rotate-[8deg] rounded-md border-[3px] border-amber-400 px-3 py-1.5 text-center font-mono text-amber-400" aria-hidden>
          <span className="block text-[9px] uppercase tracking-[0.2em]">Status</span>
          <span className="block text-sm font-bold uppercase tracking-[0.12em]">Pending KYC</span>
        </div>
      </div>

      <StubSteps steps={JOURNEY} current={step} className="mt-10 hidden sm:block lg:mt-auto lg:pt-10" />
    </>
  );

  return (
    <Pass stub={stub}>
      <Heading title="List your showroom" sub="Three short steps. After sign-up you upload your KYC documents, and our team verifies them before your cars go live." />

      <div className="mt-8">
        <RuledTabs role="progress" label="Progress" value={step} items={STEPS.map((s, i) => ({ id: i, label: s.short }))} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (step < 2) nextStep();
          else handleSubmit(onSubmit)(e);
        }}
        className="mt-7 space-y-4"
        noValidate
      >
        {step === 0 && (
          <>
            <FloatField label="Your full name" autoComplete="name" error={err.name?.message} {...register("name")} autoFocus />
            <FloatField
              label="Mobile number"
              prefix="+91"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              disabled={otpSent}
              value={pretty(v.phone)}
              onChange={(e) => setValue("phone", e.target.value.replace(/\D/g, "").slice(0, 10), { shouldValidate: formState.isSubmitted })}
              error={err.phone?.message}
              suffix={
                otpSent ? (
                  <button type="button" onClick={() => { setOtpSent(false); setValue("otpCode", ""); }} className="mr-1 h-10 rounded-xl px-3 text-xs font-medium text-muted hover:text-foreground">
                    Change
                  </button>
                ) : (
                  <button type="button" onClick={sendOtp} disabled={sending} className="mr-1 h-10 rounded-full bg-accent px-4 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#fff] transition-colors hover:bg-accent-hover disabled:opacity-60">
                    {sending ? "Sending…" : "Send code"}
                  </button>
                )
              }
            />
            {otpSent && (
              <div>
                <OtpInput value={v.otpCode} onChange={(c) => setValue("otpCode", c, { shouldValidate: c.length === 6 })} error={err.otpCode?.message} label={`Code sent to +91 ${pretty(v.phone)}`} autoFocus />
                {devCode && <p className="mt-2 px-1 text-xs text-muted">Demo code <code className="font-mono font-semibold text-foreground">{devCode}</code></p>}
              </div>
            )}
            <FloatField label="Email (optional)" type="email" autoComplete="email" error={err.email?.message} {...register("email")} />
            <div>
              <PasswordField label="Create a password" autoComplete="new-password" error={err.password?.message} {...register("password")} />
              <StrengthMeter password={v.password} />
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <FloatField label="Showroom / business name" autoComplete="organization" error={err.businessName?.message} {...register("businessName")} autoFocus />
            <FloatField
              label="GSTIN (optional for now)"
              className="[&_input]:font-mono [&_input]:uppercase"
              error={err.gstNumber?.message}
              hint="You can add it later with your KYC documents."
              {...register("gstNumber", { setValueAs: (x: string) => x.toUpperCase().trim() })}
            />
            <fieldset>
              <legend className={cn(mono, "mb-3 px-1 text-muted")}>City</legend>
              <div className="flex flex-wrap gap-2">
                {cities.data?.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={v.cityId === c.id}
                    onClick={() => setValue("cityId", c.id, { shouldValidate: true })}
                    className={cn("h-10 rounded-full border px-4 text-sm transition-colors", v.cityId === c.id ? "border-foreground bg-foreground text-white" : "border-foreground/15 hover:border-foreground/40")}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
              {err.cityId && <p className="mt-1.5 px-1 text-xs text-danger">{err.cityId.message}</p>}
            </fieldset>
            <FloatField label="Showroom address" autoComplete="street-address" {...register("address")} />
          </>
        )}

        {step === 2 && (
          <>
            {/* review as a filed form: ruled rows, mono labels, edit links */}
            <dl className="border-t-2 border-foreground">
              {[
                ["Name", v.name, 0],
                ["Mobile", `+91 ${pretty(v.phone)} · verified`, 0],
                ["Email", v.email || "Not added", 0],
                ["Showroom", v.businessName, 1],
                ["GSTIN", v.gstNumber || "Add later", 1],
                ["City", city ?? "—", 1],
                ["Address", v.address || "Not added", 1],
              ].map(([k, val, s]) => (
                <div key={k as string} className="grid grid-cols-[6rem_1fr_auto] items-baseline gap-3 border-b border-foreground/15 py-3 text-sm">
                  <dt className={cn(mono, "text-[10px] text-muted")}>{k}</dt>
                  <dd className="min-w-0 truncate">{val}</dd>
                  <button type="button" onClick={() => setStep(s as number)} aria-label={`Edit ${k}`} className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted underline-offset-4 hover:text-accent hover:underline">
                    Edit
                  </button>
                </div>
              ))}
            </dl>

            <label className="flex cursor-pointer items-start gap-3 px-1 pt-2 text-sm">
              <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--accent)]" />
              <span className="text-muted">I confirm these details are correct and agree to the dealer terms and listing policy.</span>
            </label>
          </>
        )}

        {error && <FormError>{error}</FormError>}

        <div className="flex items-center gap-3 pt-2">
          {step > 0 && (
            <button type="button" onClick={() => { setStep((s) => s - 1); setError(null); }} aria-label="Back" className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-foreground/15 hover:border-foreground/40">
              <ArrowLeft className="h-4 w-4" />
            </button>
          )}
          <PrimaryButton loading={formState.isSubmitting}>{step < 2 ? "Continue" : "Create dealer account"}</PrimaryButton>
        </div>
      </form>

      <Link href="/login" className="group mt-8 flex items-center justify-between border-y border-foreground/15 py-4 text-sm">
        <span>
          <span className={cn(mono, "block font-bold text-accent")}>Already registered?</span>
          <span className="mt-1 block">Log in to your dealer dashboard</span>
        </span>
        <span className="font-mono text-xs uppercase tracking-[0.16em] text-muted transition-colors group-hover:text-foreground">Log in →</span>
      </Link>
    </Pass>
  );
}
