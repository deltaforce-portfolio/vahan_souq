/**
 * Demo version of the auth service in docs "vahan-souq-auth" (sections 1, 2, 4, 5 and 8). It runs in the browser,
 * so it can only act out the rules; the real API enforces them server-side. Kept the same:
 *
 *   Customers   POST /auth/customer/otp/request → /auth/customer/otp/verify → (new number) POST /customers
 *               The same response for every number (no account enumeration). 60 s resend cooldown, a daily cap,
 *               5-minute codes, 5 attempts, a 10-minute single-use registration token bound to the verified phone.
 *   Staff       POST /auth/staff/login (email + password) → SMS code → POST /auth/staff/mfa/verify.
 *               One generic error for a wrong password, an unknown email or an inactive account; lockout after 5 failures.
 *   Sessions    a session family per login; a 10-minute access token and a rotating refresh token.
 *               A refresh token used twice within 10 s returns the same successor pair; any other reuse revokes the family.
 *   Account     logout, logout-all (fresh login needed), phone change (codes to the old and the new number),
 *               staff invite → activation link → password + mobile code, password reset (revokes every session).
 *
 * Not acted out here: Argon2id, AES-GCM, KMS-signed JWTs, CAPTCHA, IP/device limits, Origin checks. Tokens and codes
 * are stored as digests (see `digest`), as the real API stores HMACs, never the raw value.
 */
import type { MockDealer, MockLead, MockUser } from "./data";
import { MockHttpError } from "./errors";
import { dealerApplicationSchema, INVITABLE_ROLES, maskPhone, passwordSchema, personNameSchema, staffInviteSchema, toE164 } from "../schemas/auth";
import type { Role, SessionUser } from "../types";

export const AUTH_NOT_MINE = Symbol("auth-not-mine");

export const AUTH_RULES = {
  otpTtl: 5 * 60_000,
  otpAttempts: 5,
  resendAfter: 60, // seconds
  otpDailyCap: 10,
  registrationTtl: 10 * 60_000,
  mfaTtl: 5 * 60_000,
  accessTtl: 10 * 60_000,
  refreshLifetime: 30 * 86_400_000, // absolute; the diagram leaves the value open
  refreshGrace: 10_000,
  freshAuth: 10 * 60_000,
  activationTtl: 24 * 3_600_000,
  resetTtl: 30 * 60_000,
  loginFailures: 5,
  lockout: 15 * 60_000,
};
const DAY = 86_400_000;

/** What the browser sends: cookies (`at`, `rt` only on the refresh path), the X-CSRF-Token header, Authorization and Idempotency-Key. */
export interface MockCreds {
  at?: string | null;
  rt?: string | null;
  csrf?: string | null;
  authorization?: string | null;
  idempotencyKey?: string | null;
}
type Cookies = { at?: string | null; rt?: string | null; csrf?: string | null };
const CLEAR: Cookies = { at: null, rt: null, csrf: null };

type AccountStatus = "INVITED" | "ACTIVE" | "DISABLED";
type ChallengeKind = "CUSTOMER" | "MFA" | "ACTIVATE" | "PHONE_OLD" | "PHONE_NEW";
interface Challenge {
  id: string;
  kind: ChallengeKind;
  phone: string;
  userId: string | null;
  digest: string;
  expiresAt: number;
  attempts: number;
  usedAt: number | null;
  /** ACTIVATE only. The real API would keep the Argon2id hash, never the password. */
  activation?: { tokenDigest: string; password: string };
}
interface Family { id: string; userId: string; createdAt: number; authAt: number; expiresAt: number; endedAt: number | null; csrf: string }
interface Refresh { digest: string; familyId: string; usedAt: number | null; successor: { at: string; rt: string } | null }
interface Access { digest: string; familyId: string; expiresAt: number }
interface OneTime { digest: string; kind: "ACTIVATE" | "RESET"; userId: string; expiresAt: number; usedAt: number | null; demoLink: string }
interface Registration { digest: string; phone: string; expiresAt: number; usedAt: number | null; idempotencyKey: string | null; userId: string | null }
interface PhoneChange { id: string; userId: string; newPhone: string; oldId: string; newId: string; expiresAt: number }
interface AuthDb {
  challenges: Challenge[];
  families: Family[];
  refresh: Refresh[];
  access: Access[];
  oneTime: OneTime[];
  registrations: Registration[];
  phoneChanges: PhoneChange[];
  status: Record<string, AccountStatus>;
  hits: Record<string, number[]>;
  locks: Record<string, { fails: number; until: number }>;
  audit: { at: number; event: string; userId?: string }[];
}
/** The parts of the main demo database that auth reads and writes. */
export interface AuthMainDb {
  users: MockUser[];
  dealers: MockDealer[];
  leads: MockLead[];
  serviceRequests: { phone: string }[];
}

const AUTH_KEY = "vs-demo-auth-v1";
const empty = (): AuthDb => ({ challenges: [], families: [], refresh: [], access: [], oneTime: [], registrations: [], phoneChanges: [], status: {}, hits: {}, locks: {}, audit: [] });
let adb: AuthDb | null = null;
const now = () => Date.now();

function auth(): AuthDb {
  if (adb) return adb;
  try {
    const raw = typeof localStorage !== "undefined" ? localStorage.getItem(AUTH_KEY) : null;
    adb = raw ? { ...empty(), ...(JSON.parse(raw) as Partial<AuthDb>) } : empty();
  } catch {
    adb = empty();
  }
  return adb;
}
function persist() {
  const a = auth();
  const t = now();
  // housekeeping, as the backend's expiry job would do
  a.access = a.access.filter((x) => x.expiresAt > t);
  a.challenges = a.challenges.filter((c) => c.expiresAt > t - DAY);
  a.registrations = a.registrations.filter((r) => r.expiresAt > t - DAY);
  for (const r of a.refresh) if (r.successor && r.usedAt && t - r.usedAt > AUTH_RULES.refreshGrace) r.successor = null;
  a.audit = a.audit.slice(-200);
  try {
    localStorage.setItem(AUTH_KEY, JSON.stringify(a));
  } catch {
    /* in memory only */
  }
}
export function resetAuth() {
  adb = null;
  try {
    localStorage.removeItem(AUTH_KEY);
  } catch {
    /* nothing to clear */
  }
}

// ── primitives ──
function randomHex(bytes: number) {
  const b = new Uint8Array(bytes);
  crypto.getRandomValues(b);
  return Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
}
const token = () => randomHex(32); // 256-bit opaque
function otp() {
  const b = new Uint32Array(1);
  crypto.getRandomValues(b);
  return String(b[0] % 1_000_000).padStart(6, "0");
}
/** Stand-in for HMAC-SHA-256(pepper, value): a keyed one-way digest, so stored records never hold the raw token or code. */
function digest(value: string) {
  let h1 = 0x811c9dc5;
  let h2 = 0x9747b28c;
  for (const ch of `demo-pepper|${value}`) {
    const c = ch.charCodeAt(0);
    h1 = Math.imul(h1 ^ c, 16777619);
    h2 = Math.imul(h2 ^ c, 2246822507);
  }
  return (h1 >>> 0).toString(16).padStart(8, "0") + (h2 >>> 0).toString(16).padStart(8, "0");
}
const newId = (p: string) => `${p}${now().toString(36)}${randomHex(3)}`;
const withCookies = <T extends object>(body: T, cookies: Cookies) => ({ ...body, __cookies: cookies });
const STAFF: Role[] = ["SUPER_ADMIN", "ADMIN", "DEALER", "ENGINEER"];
export const isStaff = (u: MockUser) => STAFF.includes(u.role);
const isAdmin = (u: MockUser) => u.role === "SUPER_ADMIN" || u.role === "ADMIN";
export const accountStatus = (userId: string): AccountStatus => auth().status[userId] ?? "ACTIVE";
function audit(event: string, userId?: string) {
  auth().audit.push({ at: now(), event, userId });
}
const wait = (s: number) => (s >= 90 ? `${Math.ceil(s / 60)} minutes` : `${s} seconds`);
const tooMany = (s: number) => new MockHttpError(429, `Too many attempts. Try again in ${wait(s)}.`, "rate_limited", s);

export function sessionUser(u: MockUser): SessionUser {
  return { id: u.id, name: u.name, phone: u.phone, email: u.email, role: u.role, permissions: [], totpEnabled: false };
}

/** Per-phone OTP limits: one code per `resendAfter`, and a daily cap. */
function otpLimits(phone: string) {
  const a = auth();
  const t = now();
  const list = (a.hits[`otp:${digest(phone)}`] ?? []).filter((x) => t - x < DAY);
  a.hits[`otp:${digest(phone)}`] = list;
  const last = list[list.length - 1];
  if (last && t - last < AUTH_RULES.resendAfter * 1000) throw tooMany(Math.ceil((last + AUTH_RULES.resendAfter * 1000 - t) / 1000));
  if (list.length >= AUTH_RULES.otpDailyCap) throw tooMany(Math.ceil((list[0] + DAY - t) / 1000));
  list.push(t);
}

function newChallenge(kind: ChallengeKind, phone: string, userId: string | null, ttl: number, activation?: Challenge["activation"]) {
  const id = newId("ch_");
  const code = otp();
  const c: Challenge = { id, kind, phone, userId, digest: digest(`${id}|${code}`), expiresAt: now() + ttl, attempts: 0, usedAt: null, activation };
  auth().challenges.push(c);
  return { c, code };
}

/**
 * Checks a code. A wrong one counts an attempt; the 5th wrong one kills the challenge. Errors stay generic:
 * they never say whether the number has an account. `consume: false` checks without using the challenge up.
 */
function checkCode(c: Challenge | undefined, code: unknown, status: number, opts: { consume?: boolean; which?: string } = {}) {
  const which = opts.which ? `${opts.which} ` : "";
  if (!c || c.usedAt || now() > c.expiresAt || c.attempts >= AUTH_RULES.otpAttempts) {
    throw new MockHttpError(status, `This ${which}code has expired. Ask for a new one.`, "challenge_expired");
  }
  if (digest(`${c.id}|${String(code ?? "")}`) !== c.digest) {
    c.attempts++;
    if (c.attempts >= AUTH_RULES.otpAttempts) c.usedAt = now();
    persist();
    if (c.usedAt) throw new MockHttpError(status, `Too many wrong codes. Ask for a new ${which}code.`, "challenge_expired");
    throw new MockHttpError(status, `That ${which}code isn't right. Check it and try again.`, "otp_invalid", undefined, { attempts_left: AUTH_RULES.otpAttempts - c.attempts });
  }
  if (opts.consume !== false) c.usedAt = now();
}

// ── sessions ──
function newPair(fam: Family) {
  const a = auth();
  const at = token();
  const rt = token();
  a.access.push({ digest: digest(at), familyId: fam.id, expiresAt: now() + AUTH_RULES.accessTtl });
  a.refresh.push({ digest: digest(rt), familyId: fam.id, usedAt: null, successor: null });
  return { at, rt };
}
function issueSession(userId: string): Cookies {
  const t = now();
  const fam: Family = { id: newId("fam_"), userId, createdAt: t, authAt: t, expiresAt: t + AUTH_RULES.refreshLifetime, endedAt: null, csrf: randomHex(16) };
  auth().families.push(fam);
  const pair = newPair(fam);
  audit("login", userId);
  persist();
  return { ...pair, csrf: fam.csrf };
}
function endFamily(fam: Family) {
  const a = auth();
  fam.endedAt ??= now();
  a.access = a.access.filter((x) => x.familyId !== fam.id);
}
function revokeUser(userId: string, keepFamilyId?: string) {
  for (const f of auth().families) if (f.userId === userId && f.id !== keepFamilyId && !f.endedAt) endFamily(f);
}
function oneTimeLink(kind: OneTime["kind"], userId: string) {
  const a = auth();
  for (const x of a.oneTime) if (x.userId === userId && x.kind === kind && !x.usedAt) x.usedAt = now(); // a new link replaces the old one
  const raw = token();
  const demoLink = `${kind === "ACTIVATE" ? "/activate" : "/reset-password"}?token=${raw}`;
  a.oneTime.push({ digest: digest(raw), kind, userId, expiresAt: now() + (kind === "ACTIVATE" ? AUTH_RULES.activationTtl : AUTH_RULES.resetTtl), usedAt: null, demoLink });
  return demoLink;
}
function liveOneTime(kind: OneTime["kind"], raw: unknown) {
  const x = auth().oneTime.find((o) => o.kind === kind && o.digest === digest(String(raw ?? "")));
  return x && !x.usedAt && now() <= x.expiresAt ? x : undefined;
}
/** Demo only: the activation link "emailed" to an invited user, so an admin can open it. */
export const pendingActivationLink = (userId: string) => {
  const x = auth().oneTime.find((o) => o.kind === "ACTIVATE" && o.userId === userId && !o.usedAt && now() <= o.expiresAt);
  return x?.demoLink ?? null;
};

/** The signed-in user for a request, or a 401/403. State-changing calls must echo the session's CSRF token. */
export function authenticate(creds: MockCreds | null, method: string, users: MockUser[]) {
  const a = auth();
  const rec = creds?.at ? a.access.find((x) => x.digest === digest(creds.at!)) : undefined;
  if (!rec) throw new MockHttpError(401, "Please log in.", "unauthenticated");
  if (now() > rec.expiresAt) throw new MockHttpError(401, "Your session needs refreshing.", "token_expired");
  const family = a.families.find((f) => f.id === rec.familyId);
  const user = family && users.find((u) => u.id === family.userId);
  if (!family || family.endedAt || !user || accountStatus(user.id) !== "ACTIVE") {
    if (family) endFamily(family);
    persist();
    throw new MockHttpError(401, "Your session has ended. Please log in again.", "session_ended");
  }
  if (method !== "GET" && creds?.csrf !== family.csrf) throw new MockHttpError(403, "This request was blocked. Reload the page and try again.", "csrf_failed");
  return { user, family };
}
export type AuthContext = ReturnType<typeof authenticate>;

function requireFresh(ctx: AuthContext) {
  if (now() - ctx.family.authAt > AUTH_RULES.freshAuth) throw new MockHttpError(401, "For your security, log in again to do this.", "reauth_required");
}

type Body = Record<string, unknown> | undefined;

/** Auth routes that need no session. Returns AUTH_NOT_MINE for any other route. */
export function authPublic(method: string, p: string, body: Body, creds: MockCreds | null, db: AuthMainDb, saveMain: () => boolean): unknown {
  if (method !== "POST") return AUTH_NOT_MINE;
  const a = auth();
  const t = now();

  // 1 · customer OTP
  if (p === "/auth/customer/otp/request") {
    const phone = toE164(String(body?.phone ?? ""));
    if (!phone) throw new MockHttpError(400, "Enter a valid 10-digit mobile number", "validation_error");
    otpLimits(phone);
    const { c, code } = newChallenge("CUSTOMER", phone, null, AUTH_RULES.otpTtl);
    persist();
    // demo_code stands in for the SMS; the real 202 is { challenge_id, resend_after } for every number
    return { challenge_id: c.id, resend_after: AUTH_RULES.resendAfter, expires_in: AUTH_RULES.otpTtl / 1000, demo_code: code };
  }
  if (p === "/auth/customer/otp/verify") {
    const c = a.challenges.find((x) => x.id === body?.challenge_id && x.kind === "CUSTOMER");
    checkCode(c, body?.otp, 400);
    const phone = c!.phone;
    const u = db.users.find((x) => x.role === "CUSTOMER" && x.phone === phone);
    if (u && accountStatus(u.id) === "ACTIVE") {
      persist();
      return withCookies({ registration_required: false, user: sessionUser(u) }, issueSession(u.id));
    }
    if (u) {
      persist();
      throw new MockHttpError(400, "We couldn't sign you in. Contact support.", "account_unavailable");
    }
    const reg = token();
    a.registrations.push({ digest: digest(reg), phone, expiresAt: t + AUTH_RULES.registrationTtl, usedAt: null, idempotencyKey: null, userId: null });
    persist();
    return { registration_required: true, registration_token: reg, expires_in: AUTH_RULES.registrationTtl / 1000 };
  }
  if (p === "/customers") {
    const raw = creds?.authorization?.replace(/^Bearer\s+/i, "") ?? "";
    const reg = a.registrations.find((r) => r.digest === digest(raw));
    const key = creds?.idempotencyKey ?? null;
    // Idempotency-Key: a retried request (lost response) gets the same account back, not a second one
    if (reg?.usedAt && reg.userId && key && reg.idempotencyKey === key) {
      const u = db.users.find((x) => x.id === reg.userId)!;
      return withCookies({ user: sessionUser(u) }, issueSession(u.id));
    }
    if (!reg || reg.usedAt || t > reg.expiresAt) throw new MockHttpError(401, "Your verification has expired. Enter your number again.", "registration_expired");
    const first = personNameSchema("first name").safeParse(body?.first_name ?? "");
    const last = personNameSchema("last name").safeParse(body?.last_name ?? "");
    if (!first.success) throw new MockHttpError(400, first.error.issues[0].message, "validation_error");
    if (!last.success) throw new MockHttpError(400, last.error.issues[0].message, "validation_error");
    let u = db.users.find((x) => x.role === "CUSTOMER" && x.phone === reg.phone);
    if (!u) {
      u = { id: newId("u"), name: `${first.data} ${last.data}`, phone: reg.phone, email: null, role: "CUSTOMER" };
      db.users.push(u);
      saveMain();
    }
    reg.usedAt = t;
    reg.idempotencyKey = key;
    reg.userId = u.id;
    audit("customer_registered", u.id);
    return withCookies({ user: sessionUser(u) }, issueSession(u.id));
  }

  // 2 · staff: password, then MFA
  if (p === "/auth/staff/login") {
    const email = String(body?.email ?? "").trim().toLowerCase();
    const password = String(body?.password ?? "");
    if (!email || !password) throw new MockHttpError(400, "Enter your email and password", "validation_error");
    const lockKey = `login:${digest(email)}`; // counted for unknown emails too, so a lockout reveals nothing
    const lock = a.locks[lockKey];
    if (lock && lock.until > t) throw tooMany(Math.ceil((lock.until - t) / 1000));
    const u = db.users.find((x) => isStaff(x) && x.email?.toLowerCase() === email);
    // The real API runs a dummy Argon2id verify for an unknown email, so the timing matches a real account.
    if (!u || !u.password || u.password !== password || accountStatus(u.id) !== "ACTIVE") {
      const fails = (lock && lock.until === 0 ? lock.fails : 0) + 1;
      a.locks[lockKey] = fails >= AUTH_RULES.loginFailures ? { fails: 0, until: t + AUTH_RULES.lockout } : { fails, until: 0 };
      audit("login_failed", u?.id);
      persist();
      throw new MockHttpError(401, "Email or password is incorrect.", "invalid_credentials");
    }
    delete a.locks[lockKey];
    const { c, code } = newChallenge("MFA", u.phone, u.id, AUTH_RULES.mfaTtl);
    persist();
    return { mfa_challenge_id: c.id, methods: ["sms"], phone_hint: maskPhone(u.phone), expires_in: AUTH_RULES.mfaTtl / 1000, demo_code: code };
  }
  if (p === "/auth/staff/mfa/verify") {
    const c = a.challenges.find((x) => x.id === body?.mfa_challenge_id && (x.kind === "MFA" || x.kind === "ACTIVATE"));
    checkCode(c, body?.code, 401);
    const u = db.users.find((x) => x.id === c!.userId);
    if (!u) throw new MockHttpError(401, "Email or password is incorrect.", "invalid_credentials");
    if (c!.kind === "ACTIVATE") {
      const link = a.oneTime.find((o) => o.digest === c!.activation!.tokenDigest);
      if (!link || link.usedAt || t > link.expiresAt) {
        persist();
        throw new MockHttpError(400, "This activation link has expired or was already used. Ask for a new one.", "token_invalid");
      }
      link.usedAt = t;
      u.password = c!.activation!.password;
      a.status[u.id] = "ACTIVE";
      saveMain();
      audit("staff_activated", u.id);
    } else if (accountStatus(u.id) !== "ACTIVE") {
      persist();
      throw new MockHttpError(401, "Email or password is incorrect.", "invalid_credentials");
    }
    return withCookies({ user: sessionUser(u) }, issueSession(u.id));
  }

  // 5 · onboarding and password reset
  if (p === "/auth/staff/activate") {
    const link = liveOneTime("ACTIVATE", body?.token);
    if (!link) throw new MockHttpError(400, "This activation link has expired or was already used. Ask for a new one.", "token_invalid");
    const pw = passwordSchema.safeParse(String(body?.password ?? ""));
    if (!pw.success) throw new MockHttpError(400, pw.error.issues[0].message, "validation_error");
    const u = db.users.find((x) => x.id === link.userId);
    if (!u) throw new MockHttpError(400, "This activation link has expired or was already used. Ask for a new one.", "token_invalid");
    const { c, code } = newChallenge("ACTIVATE", u.phone, u.id, AUTH_RULES.mfaTtl, { tokenDigest: link.digest, password: pw.data });
    persist();
    return { mfa_challenge_id: c.id, methods: ["sms"], phone_hint: maskPhone(u.phone), expires_in: AUTH_RULES.mfaTtl / 1000, demo_code: code };
  }
  if (p === "/auth/staff/password/forgot") {
    const email = String(body?.email ?? "").trim().toLowerCase();
    const u = db.users.find((x) => isStaff(x) && x.email?.toLowerCase() === email && accountStatus(x.id) === "ACTIVE");
    const demo = u ? oneTimeLink("RESET", u.id) : undefined;
    persist();
    // the real 202 has no body, whether or not the email exists; demo_reset_link stands in for the email
    return { accepted: true, demo_reset_link: demo };
  }
  if (p === "/auth/staff/password/reset") {
    const link = liveOneTime("RESET", body?.token);
    if (!link) throw new MockHttpError(400, "This reset link has expired or was already used. Ask for a new one.", "token_invalid");
    const pw = passwordSchema.safeParse(String(body?.new_password ?? ""));
    if (!pw.success) throw new MockHttpError(400, pw.error.issues[0].message, "validation_error");
    const u = db.users.find((x) => x.id === link.userId);
    if (!u) throw new MockHttpError(400, "This reset link has expired or was already used. Ask for a new one.", "token_invalid");
    link.usedAt = t;
    u.password = pw.data;
    saveMain();
    revokeUser(u.id);
    audit("password_reset", u.id);
    persist();
    return { ok: true };
  }

  // 4 · refresh with rotation and reuse detection
  if (p === "/auth/token/refresh") {
    const r = creds?.rt ? a.refresh.find((x) => x.digest === digest(creds.rt!)) : undefined;
    const fam = r && a.families.find((f) => f.id === r.familyId);
    if (!r || !fam || fam.endedAt) throw new MockHttpError(401, "Your session has ended. Please log in again.", "session_ended");
    if (creds?.csrf !== fam.csrf) throw new MockHttpError(403, "This request was blocked. Reload the page and try again.", "csrf_failed");
    if (t > fam.expiresAt) {
      endFamily(fam);
      persist();
      throw new MockHttpError(401, "Your session has ended. Please log in again.", "session_ended");
    }
    if (!r.usedAt) {
      r.usedAt = t;
      r.successor = newPair(fam);
      persist();
      return withCookies({ ok: true }, { at: r.successor.at, rt: r.successor.rt });
    }
    if (t - r.usedAt < AUTH_RULES.refreshGrace && r.successor) return withCookies({ ok: true }, { at: r.successor.at, rt: r.successor.rt });
    endFamily(fam); // an old refresh token came back: assume it was stolen
    audit("refresh_reuse_detected", fam.userId);
    persist();
    throw new MockHttpError(401, "Your session has ended. Please log in again.", "session_ended");
  }

  // dealer self-registration: an inactive account plus an emailed activation link (like a staff invite)
  if (p === "/dealers/applications") {
    const parsed = dealerApplicationSchema.safeParse(body ?? {});
    if (!parsed.success) throw new MockHttpError(400, parsed.error.issues[0]?.message ?? "Check the form and try again", "validation_error");
    const v = parsed.data;
    const phone = toE164(v.phone)!;
    const email = v.email.toLowerCase();
    if (db.users.some((u) => isStaff(u) && (u.email?.toLowerCase() === email || u.phone === phone))) {
      throw new MockHttpError(409, "An account already uses this email or mobile number. Log in instead, or use different details.", "conflict");
    }
    const userId = newId("u");
    const dealerId = newId("d");
    db.users.push({ id: userId, name: v.name, phone, email, role: "DEALER", dealerId });
    db.dealers.push({
      id: dealerId, businessName: v.businessName, slug: v.businessName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), status: "PENDING_KYC",
      gstNumber: v.gstNumber || null, cityId: v.cityId, address: v.address, contactPhone: phone, whatsappPhone: phone, userId, createdAt: new Date(t).toISOString(), planId: null,
    });
    a.status[userId] = "INVITED";
    const link = oneTimeLink("ACTIVATE", userId);
    saveMain();
    persist();
    return { application_id: dealerId, demo_activation_link: link };
  }

  return AUTH_NOT_MINE;
}

/** Auth and account routes for a signed-in user. Returns AUTH_NOT_MINE for any other route. */
export function authPrivate(method: string, p: string, body: Body, ctx: AuthContext, db: AuthMainDb, saveMain: () => boolean): unknown {
  const a = auth();
  const t = now();
  const me = ctx.user;

  if (method === "GET" && p === "/me") {
    const d = me.dealerId ? db.dealers.find((x) => x.id === me.dealerId) : undefined;
    return { ...sessionUser(me), dealer: d ? { id: d.id, businessName: d.businessName, status: d.status } : null };
  }
  if (method === "POST" && p === "/auth/logout") {
    endFamily(ctx.family);
    audit("logout", me.id);
    persist();
    return withCookies({}, CLEAR);
  }
  if (method === "POST" && p === "/auth/logout-all") {
    requireFresh(ctx);
    revokeUser(me.id);
    audit("logout_all", me.id);
    persist();
    return withCookies({}, CLEAR);
  }

  // phone change: a code to the current number and one to the new number
  if (method === "POST" && p === "/me/phone/change") {
    requireFresh(ctx);
    const phone = toE164(String(body?.new_phone ?? ""));
    if (!phone) throw new MockHttpError(400, "Enter a valid 10-digit mobile number", "validation_error");
    if (phone === me.phone) throw new MockHttpError(400, "That is already your number", "validation_error");
    if (db.users.some((u) => u.id !== me.id && u.phone === phone && isStaff(u) === isStaff(me))) {
      throw new MockHttpError(409, "This number can't be used for your account.", "conflict");
    }
    otpLimits(phone);
    const old = newChallenge("PHONE_OLD", me.phone, me.id, AUTH_RULES.otpTtl);
    const neu = newChallenge("PHONE_NEW", phone, me.id, AUTH_RULES.otpTtl);
    const change: PhoneChange = { id: newId("pc_"), userId: me.id, newPhone: phone, oldId: old.c.id, newId: neu.c.id, expiresAt: t + AUTH_RULES.otpTtl };
    a.phoneChanges = [...a.phoneChanges.filter((x) => x.userId !== me.id), change];
    persist();
    return {
      change_id: change.id, resend_after: AUTH_RULES.resendAfter, expires_in: AUTH_RULES.otpTtl / 1000,
      old_phone_hint: maskPhone(me.phone), new_phone_hint: maskPhone(phone),
      demo_codes: { old: old.code, new: neu.code },
    };
  }
  if (method === "POST" && p === "/me/phone/confirm") {
    const change = a.phoneChanges.find((x) => x.id === body?.change_id && x.userId === me.id);
    if (!change || t > change.expiresAt) throw new MockHttpError(400, "This change has expired. Start again.", "challenge_expired");
    const old = a.challenges.find((c) => c.id === change.oldId);
    const neu = a.challenges.find((c) => c.id === change.newId);
    checkCode(old, body?.old_code, 400, { consume: false, which: "current number's" });
    checkCode(neu, body?.new_code, 400, { consume: false, which: "new number's" });
    old!.usedAt = neu!.usedAt = t;
    a.phoneChanges = a.phoneChanges.filter((x) => x.id !== change.id);
    const before = me.phone;
    me.phone = change.newPhone;
    if (me.role === "CUSTOMER") {
      // the demo matches a customer's enquiries by phone; the real API links them by customer id
      for (const l of db.leads) if (l.phone === before) l.phone = me.phone;
      for (const r of db.serviceRequests) if (r.phone === before) r.phone = me.phone;
    }
    saveMain();
    revokeUser(me.id, ctx.family.id);
    audit("phone_changed", me.id);
    persist();
    return { user: sessionUser(me) };
  }

  // staff admin (RBAC: admin)
  let hit: RegExpMatchArray | null;
  if (p === "/staff" || p.startsWith("/staff/")) {
    if (!isAdmin(me)) throw new MockHttpError(403, "You do not have access to this", "forbidden");
    if (method === "POST" && p === "/staff") {
      const parsed = staffInviteSchema.safeParse(body ?? {});
      if (!parsed.success) throw new MockHttpError(400, parsed.error.issues[0]?.message ?? "Check the form and try again", "validation_error");
      const v = parsed.data;
      const phone = toE164(v.phone)!;
      const email = v.email.toLowerCase();
      if (db.users.some((u) => isStaff(u) && (u.email?.toLowerCase() === email || u.phone === phone))) {
        throw new MockHttpError(409, "Someone on the team already uses this email or mobile number.", "conflict");
      }
      const u: MockUser = { id: newId("u"), name: v.name, phone, email, role: v.role };
      db.users.push(u);
      a.status[u.id] = "INVITED";
      const link = oneTimeLink("ACTIVATE", u.id);
      saveMain();
      audit("staff_invited", u.id);
      persist();
      return { id: u.id, status: "INVITED", demo_activation_link: link };
    }
    // unknown or non-staff ids are 404, never 403: don't reveal what exists
    const target = (hit = p.match(/^\/staff\/([^/]+)(\/roles)?$/)) ? db.users.find((u) => u.id === hit![1] && isStaff(u)) : undefined;
    if (!target) throw new MockHttpError(404, "Not found", "not_found");
    if (method === "GET" && !hit![2]) return { id: target.id, name: target.name, email: target.email, phone: target.phone, role: target.role, status: accountStatus(target.id) };
    if (target.id === me.id) throw new MockHttpError(400, "You can't change your own access here. Ask another admin.", "validation_error");
    if (method === "PATCH" && !hit![2]) {
      const next = body?.status;
      if (next === "DISABLED") {
        a.status[target.id] = "DISABLED";
        revokeUser(target.id);
      } else if (next === "ACTIVE") {
        if (!target.password) throw new MockHttpError(400, "They haven't activated their account yet.", "validation_error");
        a.status[target.id] = "ACTIVE";
      } else if (next !== undefined) {
        throw new MockHttpError(400, "Unknown status", "validation_error");
      }
      audit(`staff_${String(next ?? "updated").toLowerCase()}`, target.id);
      persist();
      return { id: target.id, status: accountStatus(target.id) };
    }
    if (method === "PUT" && hit![2]) {
      const role = Array.isArray(body?.roles) ? (body.roles as unknown[])[0] : undefined;
      if (!(INVITABLE_ROLES as readonly unknown[]).includes(role) || !(INVITABLE_ROLES as readonly string[]).includes(target.role)) {
        throw new MockHttpError(400, "Only admins and engineers can switch roles here.", "validation_error");
      }
      target.role = role as Role;
      saveMain();
      audit("staff_roles_changed", target.id);
      persist();
      return { id: target.id, role: target.role };
    }
  }

  return AUTH_NOT_MINE;
}
