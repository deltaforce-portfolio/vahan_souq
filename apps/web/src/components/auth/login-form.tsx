"use client";
/**
 * Login, designed as a two-part access pass: a dark stub (live readout of who is logging in + status line)
 * torn from the form along a perforation. Demo accounts hang below as workshop key tags.
 *
 * Two flows, as in the auth design (docs: vahan-souq-auth, sections 1 and 2):
 *   Customer        mobile → OTP → (first time only) first + last name → dashboard. Verify first, register after.
 *   Dealer & staff  email + password → code sent by SMS to the registered mobile → their portal.
 * The session itself is cookies set by the API; this form only ever sees the signed-in user.
 */
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import { ApiError, idempotencyKey } from "@/lib/api/api";
import { authApi, type MfaChallenge, type OtpChallenge } from "@/lib/api/auth";
import { useAuth } from "@/lib/store/auth-store";
import type { SessionUser } from "@/lib/types";
import { DEMO_LOGINS } from "@/lib/mock/data";
import { mobileSchema, personNameSchema } from "@/lib/schemas/auth";
import { cn } from "@/lib/utils/format";
import { ALL_SERVICES_LIVE } from "@/lib/config/launch";
import { FloatField, FormError, OtpInput, PasswordField, PrimaryButton } from "./fields";
import { challengeGone, DemoInbox, describeError, fmtWait, useCountdown } from "./flow-kit";
import { Pass, RuledTabs, StubSteps, mono } from "./pass";

type Mode = "customer" | "staff";
type Step =
  | { k: "phone" }
  | { k: "otp"; challenge: OtpChallenge }
  | { k: "name"; token: string; key: string }
  | { k: "creds" }
  | { k: "mfa"; challenge: MfaChallenge };

const ROLE_NOTE: Record<string, string> = { Admin: "Operations", Dealer: "Listings & leads", Engineer: "Inspection jobs", Customer: ALL_SERVICES_LIVE ? "Enquiries & saved cars" : "Bookings & garage" };
/** Key-tag colours: fixed so the tags read as physical objects in both themes. */
const TAG_STYLE: Record<string, string> = {
  Admin: "bg-[#c93a2a] text-[#fafafa]",
  Dealer: "bg-[#1b1b1d] text-[#fafafa] ring-1 ring-[#fafafa]/15",
  Engineer: "bg-[#c3ea2a] text-[#111]",
  Customer: "bg-[#f4f1ea] text-[#111] ring-1 ring-black/15",
};
const TAG_TILT = ["-rotate-3", "rotate-2", "-rotate-1", "rotate-3"];
const MFA_RESEND = 30;

const pretty = (d: string) => d.replace(/\D/g, "").slice(-10).replace(/(\d{5})(\d{0,5})/, "$1 $2").trim();
/** Phone readout: typed digits bright, the slots still to fill dim ("98765 4····"). */
function Readout({ digits }: { digits: string }) {
  const d = digits.replace(/\D/g, "").slice(-10);
  return (
    <>
      {Array.from({ length: 10 }, (_, i) => (
        <span key={i} className={cn(i === 5 && "ml-[0.45em]", d[i] ? "text-white" : "text-white/20")}>
          {d[i] ?? "0"}
        </span>
      ))}
    </>
  );
}

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/dashboard";
  const setUser = useAuth((s) => s.setUser);
  const [mode, setMode] = useState<Mode>(params.get("as") === "staff" ? "staff" : "customer");
  const [step, setStep] = useState<Step>(params.get("as") === "staff" ? { k: "creds" } : { k: "phone" });
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [resendIn, startResend] = useCountdown();
  const [lockedFor, startLock] = useCountdown();

  /** Runs an API step; a 429 starts the lock countdown, a dead challenge sends the user back a step. */
  async function run(fn: () => Promise<void>, onGone?: () => void) {
    setError(null);
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      if (e instanceof ApiError && e.status === 429 && e.retryAfter) startLock(e.retryAfter);
      if (challengeGone(e)) {
        setCode("");
        onGone?.();
      }
      setError(describeError(e));
    } finally {
      setBusy(false);
    }
  }

  function finish(user: SessionUser) {
    setUser(user);
    router.push(next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard");
  }

  function switchMode(m: Mode) {
    setMode(m);
    setStep(m === "customer" ? { k: "phone" } : { k: "creds" });
    setCode("");
    setError(null);
  }

  // ── customer ──
  const sendOtp = (e?: FormEvent) => {
    e?.preventDefault();
    if (!mobileSchema.safeParse(phone).success) return setError("Enter your 10-digit mobile number");
    return run(async () => {
      const challenge = await authApi.requestCustomerOtp(`+91${phone}`);
      setStep({ k: "otp", challenge });
      setCode("");
      startResend(challenge.resend_after);
    });
  };
  const verifyOtp = (value = code) => {
    if (step.k !== "otp") return;
    if (value.length < 6) return setError("Enter the 6-digit code");
    return run(
      async () => {
        const res = await authApi.verifyCustomerOtp(step.challenge.challenge_id, value);
        if (res.registration_required) setStep({ k: "name", token: res.registration_token, key: idempotencyKey() });
        else finish(res.user);
      },
      () => setStep({ k: "phone" }),
    );
  };
  const register = (e: FormEvent) => {
    e.preventDefault();
    if (step.k !== "name") return;
    const f = personNameSchema("first name").safeParse(first);
    const l = personNameSchema("last name").safeParse(last);
    if (!f.success) return setError(f.error.issues[0].message);
    if (!l.success) return setError(l.error.issues[0].message);
    return run(
      async () => finish((await authApi.registerCustomer(step.token, step.key, f.data, l.data)).user),
      () => setStep({ k: "phone" }),
    );
  };

  // ── staff ──
  const staffLogin = (e?: FormEvent) => {
    e?.preventDefault();
    if (!email.trim() || !password) return setError("Enter your email and password");
    return run(async () => {
      const challenge = await authApi.staffLogin(email.trim(), password);
      setStep({ k: "mfa", challenge });
      setCode("");
      startResend(MFA_RESEND);
    });
  };
  const verifyMfa = (value = code) => {
    if (step.k !== "mfa") return;
    if (value.length < 6) return setError("Enter the 6-digit code");
    return run(
      async () => finish((await authApi.verifyStaffMfa(step.challenge.mfa_challenge_id, value)).user),
      () => setStep({ k: "creds" }),
    );
  };

  const locked = lockedFor > 0;
  const lockNote = locked && <p className="text-center text-xs text-muted">You can try again in {fmtWait(lockedFor)}.</p>;

  // where the visitor is, for the status line on the stub
  const steps =
    mode === "customer"
      ? [{ label: "Mobile number" }, { label: "One-time code" }, { label: "Your name", note: "First time only" }, { label: "Your dashboard" }]
      : [{ label: "Email & password" }, { label: "Code sent to your mobile" }, { label: "Your portal" }];
  const current = { phone: 0, otp: 1, name: 2, creds: 0, mfa: 1 }[step.k];

  const stub = (
    <>
      <div className={cn(mono, "flex items-center justify-between text-white/50")}>
        <span>Access pass</span>
        <span>{mode === "customer" ? "Customer" : "Dealer & staff"}</span>
      </div>

      <div className="mt-8 lg:mt-14">
        <p className={cn(mono, "text-white/50")}>{mode === "customer" ? "Mobile number" : "Account"}</p>
        <p
          className={cn(
            "mt-3 font-mono font-bold leading-none tracking-[0.02em]",
            mode === "customer" ? "break-all text-[clamp(1.6rem,3.2vw,2.5rem)]" : "text-[clamp(1.1rem,2vw,1.6rem)] leading-tight [overflow-wrap:anywhere]",
          )}
          aria-live="polite"
        >
          {mode === "customer" ? (
            <>
              <span className="text-white/60">+91 </span>
              <Readout digits={phone} />
            </>
          ) : (
            email || <span className="text-white/60">you@company.com</span>
          )}
        </p>
      </div>

      <StubSteps steps={steps} current={current} className="mt-10 hidden sm:block lg:mt-14" />

      <div className="mt-auto hidden pt-10 lg:block">
        <p className={cn(mono, "text-white/60")}>{mode === "customer" ? "No separate sign-up" : "Two-step sign-in"}</p>
        <p className="mt-2 text-sm text-white/60">
          {mode === "customer"
            ? "New here? Verify your number and add your name. That creates your account."
            : "Dealers, inspection engineers and our operations team. After your password, we text a code to your registered mobile."}
        </p>
      </div>
    </>
  );

  return (
    <Pass stub={stub}>
      {step.k === "name" ? (
        <>
          <Heading title="One last step" sub="Your number is verified. Add your name to create your account." />
          <form onSubmit={register} className="mt-8 space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <FloatField label="First name" autoComplete="given-name" value={first} onChange={(e) => setFirst(e.target.value)} autoFocus />
              <FloatField label="Last name" autoComplete="family-name" value={last} onChange={(e) => setLast(e.target.value)} />
            </div>
            <p className="px-1 text-xs text-muted">Signed up as +91 {pretty(phone)}. Finish within 10 minutes, or verify your number again.</p>
            {error && <FormError>{error}</FormError>}
            <PrimaryButton loading={busy}>Create my account</PrimaryButton>
          </form>
        </>
      ) : step.k === "mfa" ? (
        <>
          <Heading title="Check your phone" sub={`We texted a 6-digit code to ${step.challenge.phone_hint}. It works for 5 minutes.`} />
          <form
            onSubmit={(e) => {
              e.preventDefault();
              verifyMfa();
            }}
            className="mt-8 space-y-5"
            noValidate
          >
            <OtpInput
              value={code}
              label="Code from the SMS"
              autoFocus
              onChange={(v) => {
                setCode(v);
                setError(null);
                if (v.length === 6) verifyMfa(v);
              }}
            />
            <div className="flex items-center justify-between gap-3 text-xs">
              <DemoInbox label="SMS">{step.challenge.demo_code}</DemoInbox>
              <button type="button" onClick={() => staffLogin()} disabled={busy || resendIn > 0 || locked} className="ml-auto font-medium disabled:text-muted">
                {resendIn > 0 ? `New code in ${fmtWait(resendIn)}` : "Send a new code"}
              </button>
            </div>
            {error && <FormError>{error}</FormError>}
            <PrimaryButton loading={busy}>Verify & continue</PrimaryButton>
            <button type="button" onClick={() => switchMode("staff")} className="block w-full text-center text-xs text-muted underline-offset-4 hover:text-foreground hover:underline">
              Use a different account
            </button>
          </form>
        </>
      ) : (
        <>
          <Heading
            title={mode === "customer" ? "Log in or sign up" : "Dealer & staff log in"}
            sub={mode === "customer" ? "Use your mobile number. We text you a code; no password needed." : "Use the email your account was set up with."}
          />

          {/* who is signing in: ruled tabs, not pills */}
          <div className="mt-8">
            <RuledTabs
              label="I am a"
              value={mode}
              onChange={switchMode}
              items={[
                { id: "customer", label: "Customer" },
                { id: "staff", label: "Dealer & staff" },
              ]}
            />
          </div>

          {mode === "customer" ? (
            step.k === "phone" ? (
              <form onSubmit={sendOtp} className="mt-7 space-y-5" noValidate>
                <FloatField
                  label="Mobile number"
                  prefix="+91"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel-national"
                  value={pretty(phone)}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                  hint="We’ll text you a 6-digit code."
                  autoFocus
                />
                {error && <FormError>{error}</FormError>}
                <PrimaryButton loading={busy} disabled={locked}>Send code</PrimaryButton>
                {lockNote}
              </form>
            ) : step.k === "otp" ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  verifyOtp();
                }}
                className="mt-7 space-y-5"
                noValidate
              >
                <p className="text-sm text-muted">
                  Code sent to <span className="font-medium text-foreground">+91 {pretty(phone)}</span> ·{" "}
                  <button type="button" className="font-medium text-foreground underline underline-offset-4" onClick={() => { setStep({ k: "phone" }); setError(null); }}>
                    Change
                  </button>
                </p>
                <OtpInput
                  value={code}
                  autoFocus
                  onChange={(v) => {
                    setCode(v);
                    setError(null);
                    if (v.length === 6) verifyOtp(v);
                  }}
                />
                <div className="flex items-center justify-between gap-3 text-xs">
                  <DemoInbox label="SMS">{step.challenge.demo_code}</DemoInbox>
                  <button type="button" onClick={() => sendOtp()} disabled={busy || resendIn > 0 || locked} className="ml-auto font-medium disabled:text-muted">
                    {resendIn > 0 ? `Resend in ${fmtWait(resendIn)}` : "Resend code"}
                  </button>
                </div>
                {error && <FormError>{error}</FormError>}
                <PrimaryButton loading={busy}>Verify & continue</PrimaryButton>
                {lockNote}
              </form>
            ) : null
          ) : (
            <form onSubmit={staffLogin} className="mt-7 space-y-4" noValidate>
              <FloatField label="Email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
              <PasswordField label="Password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
              <div className="flex justify-end">
                <Link href="/forgot-password" className="text-xs text-muted underline-offset-4 hover:text-foreground hover:underline pointer-coarse:py-3">
                  Forgot password?
                </Link>
              </div>
              {error && <FormError>{error}</FormError>}
              <PrimaryButton loading={busy} disabled={locked}>Continue</PrimaryButton>
              {lockNote}
            </form>
          )}

          {/* demo accounts as key tags on a rail */}
          <div className="mt-10 border-t border-dashed border-foreground/20 pt-6">
            <p className={cn(mono, "text-muted")}>Demo keys · tap one to fill the form</p>
            <div className="relative mt-5">
              <span className="absolute inset-x-0 top-0 h-1.5 rounded-full bg-foreground/15" aria-hidden />
              <div className="grid grid-cols-4 gap-2 px-1 sm:gap-3 sm:px-2">
                {DEMO_LOGINS.map((d, i) => (
                  <button
                    key={d.role}
                    type="button"
                    onClick={() => {
                      if (d.kind === "staff") {
                        switchMode("staff");
                        setEmail(d.email);
                        setPassword(d.password);
                      } else {
                        switchMode("customer");
                        setPhone(d.phone);
                      }
                    }}
                    className="group flex flex-col items-center"
                  >
                    <span className="sr-only">Fill in this account:</span>
                    {/* hook + ring */}
                    <span className="h-3 w-px bg-foreground/40" aria-hidden />
                    <span className="-mt-px h-4 w-4 rounded-full border-2 border-foreground/40" aria-hidden />
                    <span
                      className={cn(
                        "relative -mt-1 w-full origin-top rounded-[12px] px-2 pb-3 pt-5 text-center shadow-[0_10px_18px_-10px_rgba(0,0,0,0.45)] transition-transform duration-300 group-hover:rotate-0 group-focus-visible:rotate-0",
                        TAG_STYLE[d.role] ?? TAG_STYLE.Dealer,
                        TAG_TILT[i % TAG_TILT.length],
                      )}
                    >
                      <span className="absolute left-1/2 top-1.5 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-surface ring-1 ring-black/20" aria-hidden />
                      <span className="block font-mono text-[11px] uppercase tracking-[0.2em]">Demo</span>
                      <span className="mt-0.5 block text-sm font-semibold">{d.role}</span>
                      <span className="mt-1 block text-[11px] leading-tight">{ROLE_NOTE[d.role]}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <Link href="/become-dealer" className="group mt-8 flex items-center justify-between border-y border-foreground/15 py-4">
            <span>
              <span className="block font-mono text-xs font-bold uppercase tracking-[0.18em] text-accent">For dealers</span>
              <span className="mt-1 block text-sm">{ALL_SERVICES_LIVE ? "Register your showroom to start listing" : "Dealer accounts are coming soon"}</span>
            </span>
            <span className="grid h-9 w-9 place-items-center rounded-full border border-foreground/20 transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-white">
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </span>
          </Link>

          <p className="mt-6 text-xs leading-relaxed text-muted">
            By continuing you agree to our <Link href="/terms" className="underline underline-offset-2">Terms</Link> and{" "}
            <Link href="/privacy" className="underline underline-offset-2">Privacy Policy</Link>.
          </p>
        </>
      )}
    </Pass>
  );
}

export function Heading({ title, sub }: { title: string; sub: string }) {
  return (
    <div>
      <h1 className="text-[2.4rem] font-light leading-[1.05] tracking-[-0.035em] sm:text-5xl">{title}</h1>
      <p className="mt-3 text-[15px] leading-relaxed text-muted">{sub}</p>
    </div>
  );
}
