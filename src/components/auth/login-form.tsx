"use client";
/**
 * Login, designed as a two-part access pass: a dark stub (live readout of who is logging in + status line)
 * torn from the form along a perforation. Demo accounts hang below as workshop key tags.
 * The auth flow itself (OTP, password, 2FA, demo fill, ?next= redirect) is unchanged.
 */
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import { api, ApiError } from "@/lib/api/api";
import { useAuth } from "@/lib/store/auth-store";
import type { SessionUser } from "@/lib/types";
import { DEMO_LOGINS } from "@/lib/mock/data";
import { cn } from "@/lib/utils/format";
import { FloatField, FormError, OtpInput, PasswordField, PrimaryButton } from "./fields";
import { Pass, RuledTabs, StubSteps, mono } from "./pass";

type LoginResult =
  | { mfaRequired: true; mfaToken: string }
  | { mfaRequired: false; mfaSetupRequired: boolean; accessToken: string; user: SessionUser };

const ROLE_NOTE: Record<string, string> = { Admin: "Operations", Dealer: "Listings & leads", Engineer: "Inspection jobs", Customer: "Enquiries & saved cars" };
/** Key-tag colours: fixed so the tags read as physical objects in both themes. */
const TAG_STYLE: Record<string, string> = {
  Admin: "bg-[#d6402f] text-[#fafafa]",
  Dealer: "bg-[#1b1b1d] text-[#fafafa] ring-1 ring-[#fafafa]/15",
  Engineer: "bg-[#c3ea2a] text-[#111]",
  Customer: "bg-[#f4f1ea] text-[#111] ring-1 ring-black/15",
};
const TAG_TILT = ["-rotate-3", "rotate-2", "-rotate-1", "rotate-3"];
const RESEND_AFTER = 30;

/** "98765 43210" → "+919876543210"; anything already international is left alone. */
const toE164 = (digits: string) => (digits.startsWith("+") ? digits : `+91${digits.replace(/\D/g, "").slice(-10)}`);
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
  const next = useSearchParams().get("next") || "/dashboard";
  const setSession = useAuth((s) => s.setSession);
  const [tab, setTab] = useState<"otp" | "password">("otp");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [devCode, setDevCode] = useState<string | null>(null);
  const [wait, setWait] = useState(0);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [mfaToken, setMfaToken] = useState<string | null>(null);
  const [totp, setTotp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  async function run(fn: () => Promise<void>) {
    setError(null);
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function finish(res: LoginResult) {
    if (res.mfaRequired) {
      setMfaToken(res.mfaToken);
      return;
    }
    setSession(res.accessToken, res.user);
    router.push(next.startsWith("/") ? next : "/dashboard");
  }

  const sendOtp = (e?: FormEvent) => {
    e?.preventDefault();
    if (phone.replace(/\D/g, "").length < 10) return setError("Enter your 10-digit mobile number");
    return run(async () => {
      const r = await api<{ ok: boolean; devCode?: string }>("/auth/otp/request", { method: "POST", json: { phone: toE164(phone), purpose: "LOGIN" } });
      setOtpSent(true);
      setCode("");
      setWait(RESEND_AFTER);
      setDevCode(r.devCode ?? null);
    });
  };
  const verifyOtp = (value = code) => {
    if (value.length < 6) return setError("Enter the 6-digit code");
    return run(async () => finish(await api<LoginResult>("/auth/otp/verify", { method: "POST", json: { phone: toE164(phone), code: value } })));
  };
  const passwordLogin = (e: FormEvent) => {
    e.preventDefault();
    if (!identifier || !password) return setError("Enter your mobile number or email, and your password");
    return run(async () => finish(await api<LoginResult>("/auth/login", { method: "POST", json: { identifier, password } })));
  };
  const verifyMfa = (e: FormEvent) => {
    e.preventDefault();
    return run(async () => finish(await api<LoginResult>("/auth/2fa/verify", { method: "POST", json: { mfaToken, code: totp } })));
  };

  const switchTab = (t: "otp" | "password") => {
    setTab(t);
    setError(null);
  };

  // where the visitor is, for the status line on the stub
  const step = mfaToken ? 1 : tab === "otp" ? (otpSent ? 1 : 0) : password ? 1 : 0;
  const steps = tab === "otp" && !mfaToken ? ["Mobile number", "One-time code", "Your dashboard"] : ["Account", mfaToken ? "Authenticator code" : "Password", "Your dashboard"];

  const stub = (
      <>
        <div className={cn(mono, "flex items-center justify-between text-white/50")}>
          <span>Access pass</span>
          <span>Form VS / ID</span>
        </div>

        <div className="mt-8 lg:mt-14">
          <p className={cn(mono, "text-white/50")}>{tab === "otp" && !mfaToken ? "Mobile on file" : "Account"}</p>
          <p className="mt-3 break-all font-mono text-[clamp(1.6rem,3.2vw,2.5rem)] font-bold leading-none tracking-[0.02em]" aria-live="polite">
            {tab === "otp" && !mfaToken ? (
              <>
                <span className="text-white/40">+91 </span>
                <Readout digits={phone} />
              </>
            ) : (
              identifier || <span className="text-white/25">mobile / email</span>
            )}
          </p>
        </div>

        <StubSteps steps={steps.map((label) => ({ label }))} current={step} className="mt-10 hidden sm:block lg:mt-14" />

        <div className="mt-auto hidden pt-10 lg:block">
          <p className={cn(mono, "text-white/40")}>One login, four portals</p>
          <p className="mt-2 text-sm text-white/60">Customers, dealers, inspection engineers and our operations team all sign in here. Your dashboard opens for your role.</p>
        </div>
      </>
  );

  return (
    <Pass stub={stub}>
        {mfaToken ? (
          <>
            <Heading title="Two-step verification" sub="Enter the 6-digit code from your authenticator app." />
            <form onSubmit={verifyMfa} className="mt-8 space-y-5">
              <OtpInput value={totp} onChange={setTotp} label="Authenticator code" autoFocus />
              {error && <FormError>{error}</FormError>}
              <PrimaryButton loading={busy}>Verify</PrimaryButton>
            </form>
          </>
        ) : (
          <>
            <Heading title="Log in" sub="Use your mobile number. New here? Verifying your number creates your account." />

            {/* method switch: ruled tabs, not pills */}
            <div className="mt-8">
              <RuledTabs
                label="Log in with"
                value={tab}
                onChange={switchTab}
                items={[
                  { id: "otp", label: "Mobile OTP" },
                  { id: "password", label: "Password" },
                ]}
              />
            </div>

            {tab === "otp" ? (
              !otpSent ? (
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
                  <PrimaryButton loading={busy}>Send code</PrimaryButton>
                </form>
              ) : (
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
                    <button type="button" className="font-medium text-foreground underline underline-offset-4" onClick={() => { setOtpSent(false); setError(null); }}>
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
                  <div className="flex items-center justify-between text-xs">
                    {devCode ? (
                      <span className="rounded-full bg-foreground/[0.06] px-3 py-1.5 text-muted">
                        Demo code <code className="font-mono font-semibold text-foreground">{devCode}</code>
                      </span>
                    ) : <span />}
                    <button type="button" onClick={() => sendOtp()} disabled={busy || wait > 0} className="font-medium disabled:text-muted">
                      {wait > 0 ? `Resend in 0:${String(wait).padStart(2, "0")}` : "Resend code"}
                    </button>
                  </div>
                  {error && <FormError>{error}</FormError>}
                  <PrimaryButton loading={busy}>Verify & continue</PrimaryButton>
                </form>
              )
            ) : (
              <form onSubmit={passwordLogin} className="mt-7 space-y-4" noValidate>
                <FloatField label="Mobile number or email" autoComplete="username" value={identifier} onChange={(e) => setIdentifier(e.target.value)} autoFocus />
                <PasswordField label="Password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
                <div className="flex justify-end">
                  <button type="button" onClick={() => switchTab("otp")} className="text-xs text-muted underline-offset-4 hover:text-foreground hover:underline">
                    Forgot password? Log in with OTP
                  </button>
                </div>
                {error && <FormError>{error}</FormError>}
                <PrimaryButton loading={busy}>Log in</PrimaryButton>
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
                        switchTab("password");
                        setIdentifier(d.identifier);
                        setPassword(d.password);
                      }}
                      aria-label={`Fill in the ${d.role.toLowerCase()} demo account`}
                      className="group flex flex-col items-center"
                    >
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
                        <span className="block font-mono text-[10px] uppercase tracking-[0.2em] opacity-70">Demo</span>
                        <span className="mt-0.5 block text-sm font-semibold">{d.role}</span>
                        <span className="mt-1 block text-[10px] leading-tight opacity-70">{ROLE_NOTE[d.role]}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <Link href="/become-dealer" className="group mt-8 flex items-center justify-between border-y border-foreground/15 py-4">
              <span>
                <span className="block font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-accent">For dealers</span>
                <span className="mt-1 block text-sm">Register your showroom to start listing</span>
              </span>
              <span className="grid h-9 w-9 place-items-center rounded-full border border-foreground/20 transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-white">
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </span>
            </Link>

            <p className="mt-6 text-[11px] leading-relaxed text-muted">By continuing you agree to our Terms and Privacy Policy.</p>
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
