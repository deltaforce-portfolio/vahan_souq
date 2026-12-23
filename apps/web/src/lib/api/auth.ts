"use client";
/** The auth and account endpoints (docs: vahan-souq-auth, section 8), typed. Field names follow the API (snake_case). */
import { useAuth } from "../store/auth-store";
import type { SessionUser } from "../types";
import { api, ApiError } from "./api";

/** Fields the demo API adds in place of the SMS or email the real one sends. Absent with the real API. */
interface Demo {
  demo_code?: string;
}

export interface OtpChallenge extends Demo {
  challenge_id: string;
  /** Seconds before another code may be requested. */
  resend_after: number;
  expires_in: number;
}
export type OtpVerifyResult =
  | { registration_required: false; user: SessionUser }
  | { registration_required: true; registration_token: string; expires_in: number };
export interface MfaChallenge extends Demo {
  mfa_challenge_id: string;
  methods: string[];
  /** The registered mobile, masked: +91******1234 */
  phone_hint: string;
  expires_in: number;
}
export interface PhoneChange {
  change_id: string;
  resend_after: number;
  expires_in: number;
  old_phone_hint: string;
  new_phone_hint: string;
  demo_codes?: { old: string; new: string };
}
export interface Me extends SessionUser {
  dealer: { id: string; businessName: string; status: string } | null;
}

const post = <T>(path: string, json?: unknown, extra?: { bearer?: string; idempotencyKey?: string }) => api<T>(path, { method: "POST", json, ...extra });

export const authApi = {
  // customers: verify first, register after
  requestCustomerOtp: (phone: string) => post<OtpChallenge>("/auth/customer/otp/request", { phone }),
  verifyCustomerOtp: (challenge_id: string, otp: string) => post<OtpVerifyResult>("/auth/customer/otp/verify", { challenge_id, otp }),
  registerCustomer: (registrationToken: string, idempotencyKey: string, first_name: string, last_name: string) =>
    post<{ user: SessionUser }>("/customers", { first_name, last_name }, { bearer: registrationToken, idempotencyKey }),

  // staff: password, then MFA
  staffLogin: (email: string, password: string) => post<MfaChallenge>("/auth/staff/login", { email, password }),
  verifyStaffMfa: (mfa_challenge_id: string, code: string) => post<{ user: SessionUser }>("/auth/staff/mfa/verify", { mfa_challenge_id, code }),
  activateStaff: (token: string, password: string) => post<MfaChallenge>("/auth/staff/activate", { token, password }),
  forgotPassword: (email: string) => post<{ demo_reset_link?: string }>("/auth/staff/password/forgot", { email }),
  resetPassword: (token: string, new_password: string) => post<unknown>("/auth/staff/password/reset", { token, new_password }),

  // session and account
  me: () => api<Me>("/me"),
  logout: () => post<void>("/auth/logout"),
  logoutAll: () => post<void>("/auth/logout-all"),
  changePhone: (new_phone: string) => post<PhoneChange>("/me/phone/change", { new_phone }),
  confirmPhone: (change_id: string, old_code: string, new_code: string) => post<{ user: SessionUser }>("/me/phone/confirm", { change_id, old_code, new_code }),

  // staff admin
  inviteStaff: (v: { name: string; email: string; phone: string; role: string }) => post<{ id: string; status: string; demo_activation_link?: string }>("/staff", v),
  setStaffStatus: (id: string, status: "ACTIVE" | "DISABLED") => api<{ id: string; status: string }>(`/staff/${id}`, { method: "PATCH", json: { status } }),
};

/** Ends the session on the server, then forgets the user here, even if the server call fails. */
export async function signOut() {
  try {
    await authApi.logout();
  } catch {
    /* already ended */
  } finally {
    useAuth.getState().clear();
  }
}

/** A message for an auth error, with the wait spelled out on a 429. */
export function authErrorMessage(e: unknown, fallback = "Something went wrong. Please try again.") {
  return e instanceof ApiError ? e.message : fallback;
}
