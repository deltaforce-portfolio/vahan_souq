"use client";
/**
 * Staff account screens from the auth design (docs: vahan-souq-auth, section 5), on the same access pass as login:
 *   ActivateAccount  invite / dealer application link → choose a password → code to the registered mobile → portal
 *   ForgotPassword   email → the same answer whether or not the account exists
 *   ResetPassword    link from the email → new password → every session is signed out
 */
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ApiError } from "@/lib/api/api";
import { authApi, type MfaChallenge } from "@/lib/api/auth";
import { passwordSchema } from "@/lib/schemas/auth";
import { useAuth } from "@/lib/store/auth-store";
import { cn } from "@/lib/utils/format";
import { buttonClass } from "../common/ui";
import { FloatField, FormError, OtpInput, PasswordField, PrimaryButton, StrengthMeter } from "./fields";
import { challengeGone, DemoInbox, describeError, fmtWait, useCountdown } from "./flow-kit";
import { Heading } from "./login-form";
import { Pass, StubSteps, mono } from "./pass";

function Stub({ kicker, title, note, steps, current }: { kicker: string; title: string; note: string; steps: string[]; current: number }) {
  return (
    <>
      <p className={cn(mono, "text-white/50")}>{kicker}</p>
      <p className="mt-8 text-[clamp(1.7rem,3vw,2.4rem)] font-medium leading-[1.05] tracking-[-0.03em] lg:mt-12">{title}</p>
      <StubSteps steps={steps.map((label) => ({ label }))} current={current} className="mt-10 hidden sm:block lg:mt-14" />
      <p className="mt-auto hidden pt-10 text-sm text-white/60 lg:block">{note}</p>
    </>
  );
}

function usePasswordPair() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const check = () => {
    const p = passwordSchema.safeParse(password);
    if (!p.success) return p.error.issues[0].message;
    if (password !== confirm) return "The two passwords don't match";
    return null;
  };
  const fields = (label: string) => (
    <>
      <div>
        <PasswordField label={label} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus />
        <StrengthMeter password={password} />
      </div>
      <PasswordField label="Type it again" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
    </>
  );
  return { password, check, fields };
}

function LinkProblem({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <Heading title={title} sub="Links from our emails work once, for a limited time." />
      <div className="mt-8 space-y-4">
        <FormError>{children}</FormError>
        <Link href="/login?as=staff" className={buttonClass("secondary", "md")}>Go to log in</Link>
      </div>
    </>
  );
}

// ── activation ──
export function ActivateAccount() {
  const token = useSearchParams().get("token") ?? "";
  const router = useRouter();
  const setUser = useAuth((s) => s.setUser);
  const pw = usePasswordPair();
  const [challenge, setChallenge] = useState<MfaChallenge | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [dead, setDead] = useState(false);
  const [busy, setBusy] = useState(false);
  const [resendIn, startResend] = useCountdown();

  async function run(fn: () => Promise<void>) {
    setError(null);
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      if (e instanceof ApiError && e.code === "token_invalid") setDead(true);
      if (challengeGone(e)) {
        setChallenge(null);
        setCode("");
      }
      setError(describeError(e));
    } finally {
      setBusy(false);
    }
  }
  const sendCode = (e?: FormEvent) => {
    e?.preventDefault();
    const problem = pw.check();
    if (problem) return setError(problem);
    return run(async () => {
      setChallenge(await authApi.activateStaff(token, pw.password));
      setCode("");
      startResend(30);
    });
  };
  const verify = (value = code) => {
    if (!challenge) return;
    if (value.length < 6) return setError("Enter the 6-digit code");
    return run(async () => {
      setUser((await authApi.verifyStaffMfa(challenge.mfa_challenge_id, value)).user);
      router.push("/dashboard");
    });
  };

  const stub = (
    <Stub
      kicker="Account activation"
      title="Set up your sign-in"
      note="You'll sign in with your email and this password, then a code we text to your mobile."
      steps={["Choose a password", "Verify your mobile", "Your portal"]}
      current={challenge ? 1 : 0}
    />
  );
  if (!token || dead) {
    return (
      <Pass stub={stub}>
        <LinkProblem title="This link can't be used">
          {error ?? "This activation link is incomplete. Open it again from your email."} If it has expired, ask your admin (or our dealer team) to send a new one.
        </LinkProblem>
      </Pass>
    );
  }
  return (
    <Pass stub={stub}>
      {challenge ? (
        <>
          <Heading title="Verify your mobile" sub={`We texted a 6-digit code to ${challenge.phone_hint}. Enter it to activate your account.`} />
          <form onSubmit={(e) => { e.preventDefault(); verify(); }} className="mt-8 space-y-5" noValidate>
            <OtpInput value={code} label="Code from the SMS" autoFocus onChange={(v) => { setCode(v); setError(null); if (v.length === 6) verify(v); }} />
            <div className="flex items-center justify-between gap-3 text-xs">
              <DemoInbox label="SMS">{challenge.demo_code}</DemoInbox>
              <button type="button" onClick={() => sendCode()} disabled={busy || resendIn > 0} className="ml-auto font-medium disabled:text-muted">
                {resendIn > 0 ? `New code in ${fmtWait(resendIn)}` : "Send a new code"}
              </button>
            </div>
            {error && <FormError>{error}</FormError>}
            <PrimaryButton loading={busy}>Activate my account</PrimaryButton>
          </form>
        </>
      ) : (
        <>
          <Heading title="Choose a password" sub="At least 8 characters, with letters and numbers. A longer phrase is stronger." />
          <form onSubmit={sendCode} className="mt-8 space-y-4" noValidate>
            {pw.fields("New password")}
            {error && <FormError>{error}</FormError>}
            <PrimaryButton loading={busy}>Continue</PrimaryButton>
          </form>
        </>
      )}
    </Pass>
  );
}

// ── forgot password ──
export function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState<{ link?: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError("Enter the email you sign in with");
    setError(null);
    setBusy(true);
    try {
      const res = await authApi.forgotPassword(email.trim());
      setSent({ link: res?.demo_reset_link });
    } catch (e) {
      setError(describeError(e));
    } finally {
      setBusy(false);
    }
  }

  const stub = (
    <Stub
      kicker="Password reset"
      title="Back into your account"
      note="For dealers and staff. Customers don't have a password: log in with your mobile number instead."
      steps={["Your email", "Link from the email", "New password"]}
      current={sent ? 1 : 0}
    />
  );
  return (
    <Pass stub={stub}>
      {sent ? (
        <>
          <Heading title="Check your email" sub={`If ${email.trim()} belongs to an account, we've sent a reset link to it. The link works once, for 30 minutes.`} />
          <p className="mt-6 text-sm text-muted">Nothing arrived? Check spam, or try again in a minute.</p>
          {sent.link && (
            <div className="mt-8 rounded-2xl border border-dashed border-foreground/25 p-4">
              <p className={cn(mono, "text-muted")}>Demo inbox</p>
              <p className="mt-2 text-sm">This demo doesn’t send email. Open the reset link here instead:</p>
              <Link href={sent.link} className={buttonClass("primary", "md", "mt-4")}>Open reset link</Link>
            </div>
          )}
          <Link href="/login?as=staff" className="mt-8 inline-block text-sm underline underline-offset-4">Back to log in</Link>
        </>
      ) : (
        <>
          <Heading title="Forgot your password?" sub="Enter the email you sign in with. We'll send you a link to choose a new password." />
          <form onSubmit={submit} className="mt-8 space-y-4" noValidate>
            <FloatField label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
            {error && <FormError>{error}</FormError>}
            <PrimaryButton loading={busy}>Send reset link</PrimaryButton>
          </form>
          <p className="mt-6 text-sm text-muted">
            Remembered it? <Link href="/login?as=staff" className="text-foreground underline underline-offset-4">Log in</Link>
          </p>
        </>
      )}
    </Pass>
  );
}

// ── reset password ──
export function ResetPassword() {
  const token = useSearchParams().get("token") ?? "";
  const pw = usePasswordPair();
  const clear = useAuth((s) => s.clear);
  const [done, setDone] = useState(false);
  const [dead, setDead] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const problem = pw.check();
    if (problem) return setError(problem);
    setError(null);
    setBusy(true);
    try {
      await authApi.resetPassword(token, pw.password);
      clear(); // every session for this account was revoked, this one included if it was theirs
      setDone(true);
    } catch (e) {
      if (e instanceof ApiError && e.code === "token_invalid") setDead(true);
      setError(describeError(e));
    } finally {
      setBusy(false);
    }
  }

  const stub = (
    <Stub kicker="Password reset" title="Choose a new password" note="Changing your password signs you out everywhere, so anyone using your old one loses access." steps={["Your email", "Link from the email", "New password"]} current={done ? 3 : 2} />
  );
  if (!token || dead) {
    return (
      <Pass stub={stub}>
        <LinkProblem title="This link can't be used">
          {error ?? "This reset link is incomplete. Open it again from your email."}{" "}
          <Link href="/forgot-password" className="underline underline-offset-2">Ask for a new link</Link>.
        </LinkProblem>
      </Pass>
    );
  }
  return (
    <Pass stub={stub}>
      {done ? (
        <>
          <Heading title="Password changed" sub="We've signed you out on every device. Log in with your new password." />
          <Link href="/login?as=staff" className={buttonClass("primary", "md", "mt-8")}>Log in</Link>
        </>
      ) : (
        <>
          <Heading title="Choose a new password" sub="At least 8 characters, with letters and numbers." />
          <form onSubmit={submit} className="mt-8 space-y-4" noValidate>
            {pw.fields("New password")}
            {error && <FormError>{error}</FormError>}
            <PrimaryButton loading={busy}>Save new password</PrimaryButton>
          </form>
        </>
      )}
    </Pass>
  );
}
