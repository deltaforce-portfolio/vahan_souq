// @vitest-environment jsdom
/**
 * The auth rules from docs "vahan-souq-auth", as the demo API acts them out. The real backend must enforce the same.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { resetDemoData } from "@/lib/mock/api";
import { AUTH_RULES } from "@/lib/mock/auth";
import { call, credsOf, failure, otpLogin, staffLogin, status } from "./mock-helpers";

type Otp = { challenge_id: string; resend_after: number; demo_code: string };
type Mfa = { mfa_challenge_id: string; phone_hint: string; demo_code: string };
const wrong = (code: string) => (code === "000000" ? "111111" : "000000");

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 5, 1, 9, 0));
  localStorage.clear();
  resetDemoData();
});

describe("customer OTP: verify first, register after", () => {
  it("answers the same way for a known and an unknown number", async () => {
    const known = await call<Otp>("POST", "/auth/customer/otp/request", { phone: "9000000300" });
    const unknown = await call<Otp>("POST", "/auth/customer/otp/request", { phone: "9876500000" });
    expect(Object.keys(known).sort()).toEqual(Object.keys(unknown).sort());
    expect(known.resend_after).toBe(unknown.resend_after);
  });

  it("enforces the resend cooldown with 429 + Retry-After", async () => {
    await call("POST", "/auth/customer/otp/request", { phone: "9876500000" });
    const e = await failure("POST", "/auth/customer/otp/request", { phone: "+91 98765-00000" });
    expect(e.status).toBe(429);
    expect(e.retryAfter).toBeGreaterThan(0);
    vi.advanceTimersByTime(AUTH_RULES.resendAfter * 1000);
    expect(await status("POST", "/auth/customer/otp/request", { phone: "9876500000" })).toBe(200);
  });

  it("invalidates the challenge on the 5th wrong code", async () => {
    const ch = await call<Otp>("POST", "/auth/customer/otp/request", { phone: "9876500000" });
    for (let i = 1; i < AUTH_RULES.otpAttempts; i++) {
      const e = await failure("POST", "/auth/customer/otp/verify", { challenge_id: ch.challenge_id, otp: wrong(ch.demo_code) });
      expect([e.status, e.code]).toEqual([400, "otp_invalid"]);
    }
    expect((await failure("POST", "/auth/customer/otp/verify", { challenge_id: ch.challenge_id, otp: wrong(ch.demo_code) })).code).toBe("challenge_expired");
    // even the right code is refused now
    expect((await failure("POST", "/auth/customer/otp/verify", { challenge_id: ch.challenge_id, otp: ch.demo_code })).code).toBe("challenge_expired");
  });

  it("expires a code after 5 minutes and never accepts it twice", async () => {
    const ch = await call<Otp>("POST", "/auth/customer/otp/request", { phone: "9000000300" });
    await call("POST", "/auth/customer/otp/verify", { challenge_id: ch.challenge_id, otp: ch.demo_code });
    expect(await status("POST", "/auth/customer/otp/verify", { challenge_id: ch.challenge_id, otp: ch.demo_code })).toBe(400);
    vi.advanceTimersByTime(AUTH_RULES.resendAfter * 1000);
    const late = await call<Otp>("POST", "/auth/customer/otp/request", { phone: "9000000300" });
    vi.advanceTimersByTime(AUTH_RULES.otpTtl + 1);
    expect(await status("POST", "/auth/customer/otp/verify", { challenge_id: late.challenge_id, otp: late.demo_code })).toBe(400);
  });

  it("signs an existing customer straight in, with session cookies", async () => {
    const ch = await call<Otp>("POST", "/auth/customer/otp/request", { phone: "9000000300" });
    const res = await call<{ registration_required: boolean; user: { id: string } }>("POST", "/auth/customer/otp/verify", { challenge_id: ch.challenge_id, otp: ch.demo_code });
    expect(res.registration_required).toBe(false);
    expect(res.user.id).toBe("u-cust");
    expect((await call<{ id: string }>("GET", "/me", undefined, credsOf(res))).id).toBe("u-cust");
  });

  it("asks a new number for a name, with a single-use registration token", async () => {
    const ch = await call<Otp>("POST", "/auth/customer/otp/request", { phone: "9876500000" });
    const res = await call<{ registration_required: boolean; registration_token: string }>("POST", "/auth/customer/otp/verify", { challenge_id: ch.challenge_id, otp: ch.demo_code });
    expect(res.registration_required).toBe(true);
    expect("__cookies" in res).toBe(false); // no session until the account exists
    const names = { first_name: "Asha", last_name: "Rao" };
    expect(await status("POST", "/customers", names)).toBe(401);
    expect(await status("POST", "/customers", { first_name: "", last_name: "Rao" }, { authorization: `Bearer ${res.registration_token}` })).toBe(400);

    const auth = { authorization: `Bearer ${res.registration_token}`, idempotencyKey: "k-1" };
    const created = await call<{ user: { id: string; name: string; role: string } }>("POST", "/customers", names, auth);
    expect(created.user).toMatchObject({ name: "Asha Rao", role: "CUSTOMER" });
    // a retry with the same Idempotency-Key returns the same account; any other reuse is refused
    expect((await call<{ user: { id: string } }>("POST", "/customers", names, auth)).user.id).toBe(created.user.id);
    expect(await status("POST", "/customers", names, { ...auth, idempotencyKey: "k-2" })).toBe(401);
  });

  it("expires the registration token after 10 minutes", async () => {
    const ch = await call<Otp>("POST", "/auth/customer/otp/request", { phone: "9876500000" });
    const res = await call<{ registration_token: string }>("POST", "/auth/customer/otp/verify", { challenge_id: ch.challenge_id, otp: ch.demo_code });
    vi.advanceTimersByTime(AUTH_RULES.registrationTtl + 1);
    expect((await failure("POST", "/customers", { first_name: "Asha", last_name: "Rao" }, { authorization: `Bearer ${res.registration_token}` })).code).toBe("registration_expired");
  });
});

describe("staff: password, then MFA", () => {
  it("gives one generic error for a wrong password and an unknown email", async () => {
    const a = await failure("POST", "/auth/staff/login", { email: "admin@vahansouq.test", password: "nope" });
    const b = await failure("POST", "/auth/staff/login", { email: "nobody@example.test", password: "nope" });
    expect([a.status, a.code, a.message]).toEqual([b.status, b.code, b.message]);
    expect(a.status).toBe(401);
  });

  it("never lets a customer in through staff login", async () => {
    expect(await status("POST", "/auth/staff/login", { email: "customer@vahansouq.test", password: "Customer123" })).toBe(401);
  });

  it("sets no session until the SMS code is verified", async () => {
    const ch = await call<Mfa & { __cookies?: unknown }>("POST", "/auth/staff/login", { email: "admin@vahansouq.test", password: "Admin123" });
    expect(ch.__cookies).toBeUndefined();
    expect(ch.phone_hint).toBe("+91******9999");
    expect(await status("POST", "/auth/staff/mfa/verify", { mfa_challenge_id: ch.mfa_challenge_id, code: wrong(ch.demo_code) })).toBe(401);
    const ok = await call<{ user: { role: string } }>("POST", "/auth/staff/mfa/verify", { mfa_challenge_id: ch.mfa_challenge_id, code: ch.demo_code });
    expect(ok.user.role).toBe("SUPER_ADMIN");
  });

  it("locks the account after 5 failures, known or unknown email alike", async () => {
    for (const email of ["admin@vahansouq.test", "nobody@example.test"]) {
      for (let i = 0; i < AUTH_RULES.loginFailures; i++) await failure("POST", "/auth/staff/login", { email, password: "nope" });
      const e = await failure("POST", "/auth/staff/login", { email, password: email.startsWith("admin") ? "Admin123" : "x" });
      expect([e.status, e.code]).toEqual([429, "rate_limited"]);
    }
    vi.advanceTimersByTime(AUTH_RULES.lockout);
    expect(await status("POST", "/auth/staff/login", { email: "admin@vahansouq.test", password: "Admin123" })).toBe(200);
  });
});

describe("tokens: expiry, refresh rotation, reuse detection, CSRF", () => {
  it("expires the access token after 10 minutes; a refresh rotates both tokens", async () => {
    const s = await staffLogin("admin@vahansouq.test", "Admin123");
    vi.advanceTimersByTime(AUTH_RULES.accessTtl + 1);
    expect((await failure("GET", "/me", undefined, s)).code).toBe("token_expired");
    const next = credsOf(await call("POST", "/auth/token/refresh", undefined, { rt: s.rt, csrf: s.csrf }));
    expect(next.at).not.toBe(s.at);
    expect(next.rt).not.toBe(s.rt);
    expect(await status("GET", "/me", undefined, next)).toBe(200);
  });

  it("returns the same successor pair within the 10 s grace, and revokes the family on later reuse", async () => {
    const s = await staffLogin("admin@vahansouq.test", "Admin123");
    const first = credsOf(await call("POST", "/auth/token/refresh", undefined, { rt: s.rt, csrf: s.csrf }));
    const again = credsOf(await call("POST", "/auth/token/refresh", undefined, { rt: s.rt, csrf: s.csrf }));
    expect(again).toEqual(first); // two tabs refreshing at once both stay signed in
    vi.advanceTimersByTime(AUTH_RULES.refreshGrace + 1);
    expect(await status("POST", "/auth/token/refresh", undefined, { rt: s.rt, csrf: s.csrf })).toBe(401);
    // the whole family is gone, including the legitimate successor
    expect(await status("GET", "/me", undefined, first)).toBe(401);
    expect(await status("POST", "/auth/token/refresh", undefined, { rt: first.rt, csrf: first.csrf })).toBe(401);
  });

  it("refuses state-changing calls without the session's CSRF token", async () => {
    const s = await staffLogin("admin@vahansouq.test", "Admin123");
    expect(await status("POST", "/auth/logout", undefined, { at: s.at })).toBe(403);
    expect(await status("POST", "/auth/token/refresh", undefined, { rt: s.rt, csrf: "other" })).toBe(403);
    expect(await status("GET", "/me", undefined, { at: s.at })).toBe(200); // reads need no CSRF token
  });
});

describe("logout, phone change, password reset", () => {
  it("logout ends this session only; logout-all ends every session and needs a recent login", async () => {
    const a = await staffLogin("admin@vahansouq.test", "Admin123");
    const b = await staffLogin("admin@vahansouq.test", "Admin123");
    await call("POST", "/auth/logout", undefined, a);
    expect(await status("GET", "/me", undefined, a)).toBe(401);
    expect(await status("GET", "/me", undefined, b)).toBe(200);

    const c = await staffLogin("admin@vahansouq.test", "Admin123");
    vi.advanceTimersByTime(AUTH_RULES.freshAuth + 1);
    const fresh = { ...credsOf(await call("POST", "/auth/token/refresh", undefined, { rt: c.rt, csrf: c.csrf })), csrf: c.csrf }; // the CSRF cookie stays
    expect((await failure("POST", "/auth/logout-all", undefined, fresh)).code).toBe("reauth_required");
    const d = await staffLogin("admin@vahansouq.test", "Admin123");
    await call("POST", "/auth/logout-all", undefined, d);
    for (const s of [b, fresh, d]) expect(await status("GET", "/me", undefined, s)).toBe(401);
  });

  it("changes the phone only with codes from both numbers, and signs out other devices", async () => {
    const other = await otpLogin("9000000300");
    vi.advanceTimersByTime(AUTH_RULES.resendAfter * 1000);
    const me = await otpLogin("9000000300");
    expect(await status("POST", "/me/phone/change", { new_phone: "9000000100" }, me)).toBe(200); // a dealer's number is fine for a customer
    vi.advanceTimersByTime(AUTH_RULES.resendAfter * 1000);
    const ch = await call<{ change_id: string; demo_codes: { old: string; new: string } }>("POST", "/me/phone/change", { new_phone: "9876500001" }, me);
    expect(await status("POST", "/me/phone/confirm", { change_id: ch.change_id, old_code: ch.demo_codes.old, new_code: wrong(ch.demo_codes.new) }, me)).toBe(400);
    const done = await call<{ user: { phone: string } }>("POST", "/me/phone/confirm", { change_id: ch.change_id, old_code: ch.demo_codes.old, new_code: ch.demo_codes.new }, me);
    expect(done.user.phone).toBe("+919876500001");
    expect(await status("GET", "/me", undefined, me)).toBe(200);
    expect(await status("GET", "/me", undefined, other)).toBe(401);
    // the customer's enquiries moved with the number
    expect((await call<{ total: number }>("GET", "/me/enquiries", undefined, me)).total).toBeGreaterThan(0);
  });

  it("resets a password from a single-use link and revokes every session", async () => {
    const s = await staffLogin("engineer@vahansouq.test", "Engineer123");
    const forgot = await call<{ demo_reset_link?: string }>("POST", "/auth/staff/password/forgot", { email: "engineer@vahansouq.test" });
    const unknown = await call<{ demo_reset_link?: string }>("POST", "/auth/staff/password/forgot", { email: "nobody@example.test" });
    expect(unknown.demo_reset_link).toBeUndefined(); // the real API answers both with an empty 202
    const token = new URL(forgot.demo_reset_link!, "http://x").searchParams.get("token");
    expect(await status("POST", "/auth/staff/password/reset", { token, new_password: "short" })).toBe(400);
    await call("POST", "/auth/staff/password/reset", { token, new_password: "NewPass2026" });
    expect(await status("POST", "/auth/staff/password/reset", { token, new_password: "NewPass2027" })).toBe(400);
    expect(await status("GET", "/me", undefined, s)).toBe(401);
    expect(await status("POST", "/auth/staff/login", { email: "engineer@vahansouq.test", password: "Engineer123" })).toBe(401);
    expect(await status("POST", "/auth/staff/login", { email: "engineer@vahansouq.test", password: "NewPass2026" })).toBe(200);
  });
});

describe("staff onboarding", () => {
  it("lets only admins invite; the invitee activates with a password and their mobile, then signs in", async () => {
    const admin = await staffLogin("admin@vahansouq.test", "Admin123");
    const dealer = await staffLogin("demo-dealer@example.test", "Dealer123");
    const invite = { name: "Meena K", email: "meena@example.test", phone: "9123400000", role: "ENGINEER" };
    expect(await status("POST", "/staff", invite, dealer)).toBe(403);
    expect(await status("POST", "/staff", { ...invite, role: "SUPER_ADMIN" }, admin)).toBe(400);
    const res = await call<{ id: string; status: string; demo_activation_link: string }>("POST", "/staff", invite, admin);
    expect(res.status).toBe("INVITED");
    expect(await status("POST", "/staff", invite, admin)).toBe(409);
    expect(await status("POST", "/auth/staff/login", { email: invite.email, password: "anything1" })).toBe(401);

    const token = new URL(res.demo_activation_link, "http://x").searchParams.get("token");
    const ch = await call<Mfa>("POST", "/auth/staff/activate", { token, password: "Meena2026" });
    expect(ch.phone_hint).toBe("+91******0000");
    const done = await call<{ user: { role: string } }>("POST", "/auth/staff/mfa/verify", { mfa_challenge_id: ch.mfa_challenge_id, code: ch.demo_code });
    expect(done.user.role).toBe("ENGINEER");
    expect(await status("POST", "/auth/staff/activate", { token, password: "Meena2027" })).toBe(400); // single use
    expect(await status("POST", "/auth/staff/login", { email: invite.email, password: "Meena2026" })).toBe(200);
  });

  it("answers 404 for a customer or unknown id, and disabling signs the person out", async () => {
    const admin = await staffLogin("admin@vahansouq.test", "Admin123");
    expect(await status("GET", "/staff/u-cust", undefined, admin)).toBe(404);
    expect(await status("GET", "/staff/nope", undefined, admin)).toBe(404);
    expect(await status("PATCH", "/staff/u-admin", { status: "DISABLED" }, admin)).toBe(400); // not yourself
    const eng = await staffLogin("engineer@vahansouq.test", "Engineer123");
    await call("PATCH", "/staff/u-eng", { status: "DISABLED" }, admin);
    expect(await status("GET", "/me", undefined, eng)).toBe(401);
    expect(await status("POST", "/auth/staff/login", { email: "engineer@vahansouq.test", password: "Engineer123" })).toBe(401);
    await call("PATCH", "/staff/u-eng", { status: "ACTIVE" }, admin);
    expect(await status("POST", "/auth/staff/login", { email: "engineer@vahansouq.test", password: "Engineer123" })).toBe(200);
  });

  it("turns a dealer application into an inactive account with an activation link", async () => {
    const res = await call<{ demo_activation_link: string }>("POST", "/dealers/applications", {
      name: "Ravi Kumar", phone: "9123411111", email: "ravi@example.test", businessName: "Ravi Motors", gstNumber: "", cityId: "c1", address: "",
    });
    expect(await status("POST", "/auth/staff/login", { email: "ravi@example.test", password: "whatever1" })).toBe(401);
    const token = new URL(res.demo_activation_link, "http://x").searchParams.get("token");
    const ch = await call<Mfa>("POST", "/auth/staff/activate", { token, password: "RaviMotors1" });
    const s = credsOf(await call("POST", "/auth/staff/mfa/verify", { mfa_challenge_id: ch.mfa_challenge_id, code: ch.demo_code }));
    expect((await call<{ role: string; dealer: { status: string } }>("GET", "/me", undefined, s))).toMatchObject({ role: "DEALER", dealer: { status: "PENDING_KYC" } });
  });
});
