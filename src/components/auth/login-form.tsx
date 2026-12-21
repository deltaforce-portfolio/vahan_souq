"use client";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowUpRight, KeyRound, ShieldCheck, Smartphone, Store, Wrench } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth-store";
import type { SessionUser } from "@/lib/types";
import { DEMO_LOGINS } from "@/lib/mock/data";
import { cn } from "@/lib/format";
import { FloatField, FormError, OtpInput, PasswordField, PrimaryButton } from "./fields";

type LoginResult =
  | { mfaRequired: true; mfaToken: string }
  | { mfaRequired: false; mfaSetupRequired: boolean; accessToken: string; user: SessionUser };

const ROLE_ICON: Record<string, typeof Store> = { Admin: ShieldCheck, Dealer: Store, Engineer: Wrench };
const ROLE_NOTE: Record<string, string> = { Admin: "Approvals & reports", Dealer: "Listings & leads", Engineer: "Inspection jobs" };
const RESEND_AFTER = 30;

/** "98765 43210" → "+919876543210"; anything already international is left alone. */
const toE164 = (digits: string) => (digits.startsWith("+") ? digits : `+91${digits.replace(/\D/g, "").slice(-10)}`);
const pretty = (d: string) => d.replace(/\D/g, "").slice(-10).replace(/(\d{5})(\d{0,5})/, "$1 $2").trim();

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

  if (mfaToken) {
    return (
      <div>
        <Heading title="Two-step verification" sub="Enter the 6-digit code from your authenticator app." />
        <form onSubmit={verifyMfa} className="mt-8 space-y-5">
          <OtpInput value={totp} onChange={setTotp} label="Authenticator code" autoFocus />
          {error && <FormError>{error}</FormError>}
          <PrimaryButton loading={busy}>Verify</PrimaryButton>
        </form>
      </div>
    );
  }

  return (
    <div>
      <Heading title="Welcome back" sub="Log in with your mobile number. New here? Verifying your number creates your account." />

      <div className="mt-8 grid grid-cols-2 gap-1 rounded-full bg-foreground/[0.06] p-1" role="tablist" aria-label="Log in with">
        {([["otp", "Mobile OTP", Smartphone], ["password", "Password", KeyRound]] as const).map(([t, label, Icon]) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => {
              setTab(t);
              setError(null);
            }}
            className={cn("inline-flex h-11 items-center justify-center gap-2 rounded-full text-sm transition-colors", tab === t ? "bg-surface font-medium shadow-sm" : "text-muted hover:text-foreground")}
          >
            <Icon className="h-4 w-4" aria-hidden /> {label}
          </button>
        ))}
      </div>

      {tab === "otp" ? (
        !otpSent ? (
          <form onSubmit={sendOtp} className="mt-6 space-y-5" noValidate>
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
            className="mt-6 space-y-5"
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
        <form onSubmit={passwordLogin} className="mt-6 space-y-4" noValidate>
          <FloatField label="Mobile number or email" autoComplete="username" value={identifier} onChange={(e) => setIdentifier(e.target.value)} autoFocus />
          <PasswordField label="Password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <div className="flex justify-end">
            <button type="button" onClick={() => { setTab("otp"); setError(null); }} className="text-xs text-muted underline-offset-4 hover:text-foreground hover:underline">
              Forgot password? Log in with OTP
            </button>
          </div>
          {error && <FormError>{error}</FormError>}
          <PrimaryButton loading={busy}>Log in</PrimaryButton>
        </form>
      )}

      {/* demo accounts */}
      <div className="mt-10">
        <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.18em] text-muted">
          <span className="h-px flex-1 bg-foreground/10" /> Try a demo account <span className="h-px flex-1 bg-foreground/10" />
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {DEMO_LOGINS.map((d) => {
            const Icon = ROLE_ICON[d.role] ?? ShieldCheck;
            return (
              <button
                key={d.role}
                type="button"
                onClick={() => {
                  setTab("password");
                  setIdentifier(d.identifier);
                  setPassword(d.password);
                  setError(null);
                }}
                className="group rounded-2xl border border-foreground/10 bg-surface p-3 text-left transition-colors hover:border-foreground/40"
              >
                <span className="grid h-8 w-8 place-items-center rounded-full bg-foreground/[0.06] transition-colors group-hover:bg-foreground group-hover:text-white">
                  <Icon className="h-4 w-4" aria-hidden />
                </span>
                <span className="mt-2 block text-sm font-medium">{d.role}</span>
                <span className="block text-[11px] leading-tight text-muted">{ROLE_NOTE[d.role]}</span>
              </button>
            );
          })}
        </div>
      </div>

      <Link href="/become-dealer" className="group mt-6 flex items-center justify-between rounded-2xl bg-foreground/[0.04] p-4 transition-colors hover:bg-foreground/[0.08]">
        <span>
          <span className="block text-sm font-medium">Selling cars?</span>
          <span className="block text-xs text-muted">Register your showroom to start listing</span>
        </span>
        <span className="grid h-9 w-9 place-items-center rounded-full bg-surface transition-transform group-hover:rotate-45"><ArrowUpRight className="h-4 w-4" /></span>
      </Link>

      <p className="mt-6 text-center text-[11px] leading-relaxed text-muted">
        By continuing you agree to our Terms and Privacy Policy.
      </p>
    </div>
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
