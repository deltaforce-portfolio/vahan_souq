"use client";
import { create } from "zustand";
import type { SessionUser } from "../types";

interface AuthState {
  /** Who is signed in. Tokens are HttpOnly cookies, so the page only ever holds the user, never a token. */
  user: SessionUser | null;
  /** False until the first GET /me on page load has answered. */
  ready: boolean;
  setUser: (user: SessionUser) => void;
  clear: () => void;
  markReady: () => void;
}

export const useAuth = create<AuthState>((set) => ({
  user: null,
  ready: false,
  setUser: (user) => set({ user }),
  clear: () => set({ user: null }),
  markReady: () => set({ ready: true }),
}));
