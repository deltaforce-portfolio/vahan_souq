"use client";
/**
 * Sign-in & security on My account (docs: vahan-souq-auth, section 5):
 *   change mobile number  a code to the current number and one to the new one; other devices are signed out
 *   password (staff)      emails a reset link; resetting signs out every device
 *   log out everywhere    revokes every session of this account
 * Changing the number and logging out everywhere need a recent login; if it's too old, the API answers
 * reauth_required and we offer to log in again.
 */
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ApiError } from "@/lib/api/api";
import { authApi, signOut, type PhoneChange } from "@/lib/api/auth";
import { mobileSchema } from "@/lib/schemas/auth";
import { useAuth } from "@/lib/store/auth-store";
import { Alert, Button, buttonClass, Input, Label } from "../../common/ui";
import { OtpInput } from "../../auth/fields";
import { DemoInbox, describeError } from "../../auth/flow-kit";
import { Panel } from "../common";

const prettyPhone = (e164: string) => `+91 ${e164.slice(3, 8)} ${e164.slice(8)}`;

function Row({ title, text, children }: { title: string; text: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <p className="text-sm font-medium">{title}</p>
        <div className="mt-0.5 text-sm text-muted">{text}</div>
      </div>
      {children && <div className="shrink-0">{children}</div>}
    </div>
  );
}

export function AccountSecurity() {
  const user = useAuth((s) => s.user)!;
  const setUser = useAuth((s) => s.setUser);
  const router = useRouter();
  const staff = user.role !== "CUSTOMER";
  const [reauth, setReauth] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // phone change
  const [editing, setEditing] = useState(false);
  const [newPhone, setNewPhone] = useState("");
  const [change, setChange] = useState<PhoneChange | null>(null);
  const [oldCode, setOldCode] = useState("");
  const [newCode, setNewCode] = useState("");
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  // password reset (staff)
  const [resetLink, setResetLink] = useState<{ link?: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  /** Runs an action; `reauth_required` switches the panel to "log in again". */
  async function act(key: string, fn: () => Promise<void>, onError: (m: string | null) => void) {
    onError(null);
    setNotice(null);
    setBusy(key);
    try {
      await fn();
    } catch (e) {
      if (e instanceof ApiError && e.code === "reauth_required") setReauth(true);
      else onError(describeError(e));
    } finally {
      setBusy(null);
    }
  }

  const closePhone = () => {
    setEditing(false);
    setChange(null);
    setNewPhone("");
    setOldCode("");
    setNewCode("");
    setPhoneError(null);
  };
  const sendCodes = () => {
    if (!mobileSchema.safeParse(newPhone).success) return setPhoneError("Enter a valid 10-digit mobile number");
    return act("send", async () => setChange(await authApi.changePhone(`+91${newPhone}`)), setPhoneError);
  };
  const confirmPhone = () => {
    if (!change) return;
    if (oldCode.length < 6 || newCode.length < 6) return setPhoneError("Enter both 6-digit codes");
    return act(
      "confirm",
      async () => {
        const { user: updated } = await authApi.confirmPhone(change.change_id, oldCode, newCode);
        setUser(updated);
        closePhone();
        setNotice(`Your mobile number is now ${prettyPhone(updated.phone)}. Other devices were signed out.`);
      },
      (m) => {
        setPhoneError(m);
        if (m && /expired|Ask for a new/.test(m)) setChange(null);
      },
    );
  };

  const logInAgain = async () => {
    await signOut();
    router.push(`/login?next=${encodeURIComponent("/dashboard/account")}${staff ? "&as=staff" : ""}`);
  };
  const logoutAll = () => {
    if (!window.confirm("Log out of Vahan Souq on every device, including this one?")) return;
    return act(
      "all",
      async () => {
        await authApi.logoutAll();
        useAuth.getState().clear();
        router.push(`/login${staff ? "?as=staff" : ""}`);
      },
      setError,
    );
  };

  return (
    <Panel title="Sign-in & security">
      {reauth && (
        <div className="border-b border-border px-4 py-3">
          <Alert tone="info">
            For your security, this needs a recent login.{" "}
            <button type="button" onClick={logInAgain} className="font-semibold underline underline-offset-2">Log in again</button>, then come back here.
          </Alert>
        </div>
      )}
      {notice && <div className="border-b border-border px-4 py-3"><Alert tone="success">{notice}</Alert></div>}

      <div className="divide-y divide-border">
        <Row
          title="How you sign in"
          text={staff ? "Email and password, then a code we text to your mobile." : "Your mobile number and a one-time code. No password."}
        />

        <Row title="Mobile number" text={<span className="font-mono">{prettyPhone(user.phone)}</span>}>
          {!editing && <Button variant="outline" size="sm" onClick={() => { setEditing(true); setNotice(null); }}>Change</Button>}
        </Row>
        {editing && (
          <div className="space-y-4 bg-background/50 px-4 py-4">
            {!change ? (
              <>
                <div className="max-w-xs">
                  <Label htmlFor="new-phone">New mobile number</Label>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted">+91</span>
                    <Input id="new-phone" type="tel" inputMode="tel" autoComplete="tel-national" value={newPhone} onChange={(e) => setNewPhone(e.target.value.replace(/\D/g, "").slice(0, 10))} autoFocus />
                  </div>
                </div>
                <p className="text-xs text-muted">We text a code to your current number and one to the new number, so we know both are yours.</p>
              </>
            ) : (
              <div className="grid gap-5 lg:grid-cols-2">
                <div>
                  <OtpInput value={oldCode} onChange={setOldCode} label={`Code sent to your current number ${change.old_phone_hint}`} autoFocus />
                  <DemoInbox label="SMS" className="mt-2">{change.demo_codes?.old}</DemoInbox>
                </div>
                <div>
                  <OtpInput value={newCode} onChange={setNewCode} label={`Code sent to the new number ${change.new_phone_hint}`} />
                  <DemoInbox label="SMS" className="mt-2">{change.demo_codes?.new}</DemoInbox>
                </div>
              </div>
            )}
            {phoneError && <Alert>{phoneError}</Alert>}
            <div className="flex flex-wrap gap-2">
              {change ? (
                <Button size="sm" onClick={confirmPhone} loading={busy === "confirm"}>Confirm new number</Button>
              ) : (
                <Button size="sm" onClick={sendCodes} loading={busy === "send"}>Send codes</Button>
              )}
              <Button size="sm" variant="ghost" onClick={closePhone}>Cancel</Button>
            </div>
          </div>
        )}

        {staff && user.email && (
          <Row
            title="Password"
            text={
              resetLink
                ? `We emailed a reset link to ${user.email}. It works once, for 30 minutes.`
                : "To change it, we email you a link. Changing it signs you out on every device."
            }
          >
            {resetLink?.link ? (
              <Link href={resetLink.link} className={buttonClass("outline", "sm")}>Open demo email link</Link>
            ) : (
              !resetLink && (
                <Button variant="outline" size="sm" loading={busy === "reset"} onClick={() => act("reset", async () => setResetLink({ link: (await authApi.forgotPassword(user.email!))?.demo_reset_link }), setError)}>
                  Email me a reset link
                </Button>
              )
            )}
          </Row>
        )}

        <Row title="Log out everywhere" text="Ends every session of this account, on every phone and computer, including this one.">
          <Button variant="outline" size="sm" loading={busy === "all"} onClick={logoutAll}>Log out of all devices</Button>
        </Row>
      </div>
      {error && <div className="border-t border-border px-4 py-3"><Alert>{error}</Alert></div>}
    </Panel>
  );
}
