"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { ArrowLeft, Check, CheckCircle2, FileCheck2, PencilLine, Rocket } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth-store";
import { useCities } from "@/lib/queries";
import type { SessionUser } from "@/lib/types";
import { cn } from "@/lib/format";
import { FloatField, FormError, OtpInput, PasswordField, PrimaryButton, StrengthMeter } from "./fields";
import { Heading } from "./login-form";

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
  { title: "Your details", fields: ["name", "phone", "otpCode", "email", "password"] as const },
  { title: "Showroom", fields: ["businessName", "gstNumber", "cityId", "address"] as const },
  { title: "Review", fields: [] as const },
];

const EMPTY: Form = { name: "", phone: "", otpCode: "", email: "", password: "", businessName: "", gstNumber: "", address: "", cityId: "" };

const pretty = (d: string) => d.replace(/(\d{5})(\d{0,5})/, "$1 $2").trim();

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

  return (
    <div>
      <Heading title="List your showroom" sub="Three short steps. After sign-up you upload your KYC documents, and our team verifies them before your cars go live." />

      {/* stepper */}
      <ol className="mt-8 grid grid-cols-3 gap-2" aria-label="Progress">
        {STEPS.map((s, i) => (
          <li key={s.title} aria-current={i === step ? "step" : undefined}>
            <span className={cn("block h-1 rounded-full transition-colors", i <= step ? "bg-foreground" : "bg-foreground/10")} />
            <span className={cn("mt-2 flex items-center gap-1.5 text-xs", i === step ? "font-medium text-foreground" : "text-muted")}>
              {i < step ? <Check className="h-3.5 w-3.5" aria-hidden /> : <span className="tabular-nums">{i + 1}.</span>} {s.title}
            </span>
          </li>
        ))}
      </ol>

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
                  <button type="button" onClick={sendOtp} disabled={sending} className="mr-1 h-10 rounded-xl bg-foreground px-3.5 text-xs font-medium text-white disabled:opacity-60">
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
              className="[&_input]:uppercase"
              error={err.gstNumber?.message}
              hint="You can add it later with your KYC documents."
              {...register("gstNumber", { setValueAs: (x: string) => x.toUpperCase().trim() })}
            />
            <fieldset>
              <legend className="mb-2 px-1 text-xs text-muted">City</legend>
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
            <dl className="divide-y divide-foreground/10 rounded-3xl border border-foreground/10 bg-surface">
              {[
                ["Name", v.name, 0],
                ["Mobile", `+91 ${pretty(v.phone)} · verified`, 0],
                ["Email", v.email || "Not added", 0],
                ["Showroom", v.businessName, 1],
                ["GSTIN", v.gstNumber || "Add later", 1],
                ["City", city ?? "—", 1],
                ["Address", v.address || "Not added", 1],
              ].map(([k, val, s]) => (
                <div key={k as string} className="flex items-center gap-3 px-5 py-3 text-sm">
                  <dt className="w-24 shrink-0 text-muted">{k}</dt>
                  <dd className="min-w-0 flex-1 truncate">{val}</dd>
                  <button type="button" onClick={() => setStep(s as number)} aria-label={`Edit ${k}`} className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-background hover:text-foreground">
                    <PencilLine className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </dl>

            <div className="rounded-3xl bg-foreground/[0.04] p-5">
              <p className="text-sm font-medium">What happens next</p>
              <ol className="mt-3 space-y-3 text-sm">
                {[
                  [CheckCircle2, "Account created", "You can sign in to your dealer dashboard straight away."],
                  [FileCheck2, "Upload KYC", "GST certificate, trade licence and ID proof."],
                  [Rocket, "Go live", "Once verified, add cars and start getting enquiries."],
                ].map(([Icon, t, d], i) => {
                  const I = Icon as typeof Rocket;
                  return (
                    <li key={i} className="flex gap-3">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-surface"><I className="h-4 w-4" aria-hidden /></span>
                      <span>
                        <span className="block font-medium">{t as string}</span>
                        <span className="block text-xs text-muted">{d as string}</span>
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>

            <label className="flex cursor-pointer items-start gap-3 px-1 text-sm">
              <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--foreground)]" />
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

      <p className="mt-8 text-center text-sm text-muted">
        Already registered?{" "}
        <Link href="/login" className="font-medium text-foreground underline underline-offset-4">Log in</Link>
      </p>
    </div>
  );
}
