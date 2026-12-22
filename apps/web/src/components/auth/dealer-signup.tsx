"use client";
/**
 * Dealer sign-up, on the same two-part pass as the login page. The stub shows a live registration card
 * that fills in as the dealer types, stamped PENDING KYC (the real status of a new dealer account),
 * and the full journey from sign-up to going live.
 *
 * Dealers are staff accounts (docs: vahan-souq-auth, section 5), so this form only applies: it creates an
 * inactive account and emails an activation link. The dealer sets a password and verifies their mobile there,
 * then signs in with email + password + SMS code like the rest of the team.
 */
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { ArrowLeft, MailCheck } from "lucide-react";
import { api, ApiError } from "@/lib/api/api";
import { useCities } from "@/lib/api/queries";
import { dealerApplicationSchema as schema, type DealerApplication as Form } from "@/lib/schemas/auth";
import { cn } from "@/lib/utils/format";
import { buttonClass } from "../common/ui";
import { FloatField, FormError, PrimaryButton } from "./fields";
import { Heading } from "./login-form";
import { Pass, RuledTabs, StubSteps, mono } from "./pass";

const STEPS = [
  { title: "Your details", short: "01 · You", fields: ["name", "phone", "email"] as const },
  { title: "Showroom", short: "02 · Showroom", fields: ["businessName", "gstNumber", "cityId", "address"] as const },
  { title: "Review", short: "03 · Review", fields: [] as const },
];

/** The whole journey on the stub: the three sign-up steps, then what happens after. */
const JOURNEY = [
  { label: "Your details" },
  { label: "Showroom" },
  { label: "Review & apply" },
  { label: "Activate your account", note: "From the email: set a password, verify your mobile" },
  { label: "Upload KYC", note: "GST certificate, trade licence, ID proof" },
  { label: "Verification & go live", note: "Our team checks your documents" },
];

const EMPTY: Form = { name: "", phone: "", email: "", businessName: "", gstNumber: "", address: "", cityId: "" };

const pretty = (d: string) => d.replace(/(\d{5})(\d{0,5})/, "$1 $2").trim();

/** One row of the registration card on the stub. */
function CardRow({ label, value, placeholder }: { label: string; value?: string; placeholder: string }) {
  return (
    <div className="flex items-baseline gap-3 border-t border-white/10 py-2.5">
      <dt className={cn(mono, "w-20 shrink-0 text-[11px] text-white/40")}>{label}</dt>
      <dd className={cn("min-w-0 flex-1 truncate font-mono text-sm", value ? "text-white" : "text-white/25")}>{value || placeholder}</dd>
    </div>
  );
}

export function DealerSignup() {
  const cities = useCities();
  const [step, setStep] = useState(0);
  const [agree, setAgree] = useState(false);
  const [done, setDone] = useState<{ email: string; link?: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, setValue, control, trigger, formState } = useForm<Form>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: EMPTY,
  });
  const v = { ...EMPTY, ...useWatch({ control }) } as Form;
  const err = formState.errors;

  async function nextStep() {
    setError(null);
    const ok = await trigger([...STEPS[step].fields]);
    if (ok) setStep((s) => s + 1);
  }

  async function onSubmit(values: Form) {
    setError(null);
    if (!agree) return setError("Please accept the dealer terms to continue.");
    try {
      const res = await api<{ demo_activation_link?: string }>("/dealers/applications", { method: "POST", json: values });
      setDone({ email: values.email, link: res.demo_activation_link });
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Registration failed. Please try again.");
    }
  }

  const city = cities.data?.find((c) => c.id === v.cityId)?.name;
  const mobile = v.phone ? `+91 ${pretty(v.phone)}` : "";

  const stub = (
    <>
      <div className={cn(mono, "flex items-center justify-between text-white/50")}>
        <span>Dealer registration</span>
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
          <span className="block text-[11px] uppercase tracking-[0.2em]">Status</span>
          <span className="block text-sm font-bold uppercase tracking-[0.12em]">Pending KYC</span>
        </div>
      </div>

      <StubSteps steps={JOURNEY} current={done ? 3 : step} className="mt-10 hidden sm:block lg:mt-auto lg:pt-10" />
    </>
  );

  if (done) {
    return (
      <Pass stub={stub}>
        <MailCheck className="h-10 w-10 text-accent" aria-hidden />
        <div className="mt-6">
          <Heading title="Check your email" sub={`We sent an activation link to ${done.email}. Open it within 24 hours to set your password and verify your mobile number.`} />
        </div>
        <ol className="mt-8 space-y-3 border-t border-foreground/15 pt-6 text-sm">
          <li className="flex gap-3"><span className="font-mono text-muted">01</span> Open the link and choose a password.</li>
          <li className="flex gap-3"><span className="font-mono text-muted">02</span> Enter the code we text to +91 {pretty(v.phone)}.</li>
          <li className="flex gap-3"><span className="font-mono text-muted">03</span> Your dealer dashboard opens. Upload your KYC documents there.</li>
        </ol>
        {done.link && (
          <div className="mt-8 rounded-2xl border border-dashed border-foreground/25 p-4">
            <p className={cn(mono, "text-muted")}>Demo inbox</p>
            <p className="mt-2 text-sm">This demo doesn’t send email. Open the activation link here instead:</p>
            <Link href={done.link} className={buttonClass("primary", "md", "mt-4")}>Open activation link</Link>
          </div>
        )}
      </Pass>
    );
  }

  return (
    <Pass stub={stub}>
      <Heading title="List your showroom" sub="Three short steps. We then email you a link to activate your account. After that you upload your KYC documents, and our team verifies them before your cars go live." />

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
              value={pretty(v.phone)}
              onChange={(e) => setValue("phone", e.target.value.replace(/\D/g, "").slice(0, 10), { shouldValidate: formState.isSubmitted })}
              error={err.phone?.message}
              hint="You verify it with a code when you activate your account."
            />
            <FloatField label="Work email" type="email" autoComplete="email" error={err.email?.message} hint="We send your activation link here. You sign in with it." {...register("email")} />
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
                ["Mobile", `+91 ${pretty(v.phone)}`, 0],
                ["Email", v.email, 0],
                ["Showroom", v.businessName, 1],
                ["GSTIN", v.gstNumber || "Add later", 1],
                ["City", city ?? "—", 1],
                ["Address", v.address || "Not added", 1],
              ].map(([k, val, s]) => (
                <div key={k as string} className="grid grid-cols-[6rem_1fr_auto] items-baseline gap-3 border-b border-foreground/15 py-3 text-sm">
                  <dt className={cn(mono, "text-[11px] text-muted")}>{k}</dt>
                  <dd className="min-w-0 truncate">{val}</dd>
                  <button type="button" onClick={() => setStep(s as number)} aria-label={`Edit ${k}`} className="font-mono text-xs uppercase tracking-[0.14em] text-muted underline-offset-4 hover:text-accent hover:underline">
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
          <PrimaryButton loading={formState.isSubmitting}>{step < 2 ? "Continue" : "Send application"}</PrimaryButton>
        </div>
      </form>

      <Link href="/login?as=staff" className="group mt-8 flex items-center justify-between border-y border-foreground/15 py-4 text-sm">
        <span>
          <span className={cn(mono, "block font-bold text-accent")}>Already registered?</span>
          <span className="mt-1 block">Log in to your dealer dashboard</span>
        </span>
        <span className="font-mono text-xs uppercase tracking-[0.16em] text-muted transition-colors group-hover:text-foreground">Log in →</span>
      </Link>
    </Pass>
  );
}
