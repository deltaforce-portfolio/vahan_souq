"use client";
import { create } from "zustand";
import type { SessionUser } from "../types";

interface AuthState {
  /** Access token lives in memory only; the refresh token is an HttpOnly cookie. */
  accessToken: string | null;
  user: SessionUser | null;
  ready: boolean;
  setSession: (token: string, user: SessionUser) => void;
  setToken: (token: string) => void;
  clear: () => void;
  markReady: () => void;
}

export const useAuth = create<AuthState>((set) => ({
  accessToken: null,
  user: null,
  ready: false,
  setSession: (accessToken, user) => set({ accessToken, user }),
  setToken: (accessToken) => set({ accessToken }),
  clear: () => set({ accessToken: null, user: null }),
  markReady: () => set({ ready: true }),
}));
