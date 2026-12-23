"use client";
/**
 * Data hooks for PDI bookings, My garage, saved searches, dealer listing performance and featured requests
 * (served by src/lib/mock/extras.ts). Query keys follow the dashboard's convention: "customer", "dealer"
 * and "admin" prefixes, so each role's actions refresh that role's lists.
 */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "./api";
import type { Booking, FeatureRequest, GarageCar, SavedSearch } from "../mock/extras";

export type { Booking, BookingStatus, GarageCar, SavedSearch } from "../mock/extras";
export { BOOKING_STEPS, localDate } from "../mock/extras";

export interface Slot { time: string; available: boolean }
export interface ListingPerformance {
  id: string; title: string; slug: string; status: string; city: { name: string; slug: string } | null; isFeatured: boolean;
  views: number; leads: number; newLeads: number; lastLeadAt: string | null;
  featureRequest: { status: FeatureRequest["status"]; createdAt: string } | null;
}
export interface FeatureRequestRow extends FeatureRequest {
  car: { title: string; slug: string; city: { name: string; slug: string } | null; expectedPrice: number | null } | null;
  dealer: { businessName: string } | null;
}

export const useSlots = (date: string, city: string) =>
  useQuery({ queryKey: ["slots", date, city], queryFn: () => api<Slot[]>(`/pdi/slots?date=${date}&city=${encodeURIComponent(city)}`), enabled: !!date && !!city });

export const useMyBookings = (enabled = true) => useQuery({ queryKey: ["customer", "bookings"], queryFn: () => api<Booking[]>("/me/bookings"), enabled });
export const useAdminBookings = () => useQuery({ queryKey: ["admin", "bookings"], queryFn: () => api<Booking[]>("/admin/bookings") });
export const useGarage = () => useQuery({ queryKey: ["customer", "garage"], queryFn: () => api<GarageCar[]>("/me/garage") });
export const useSavedSearches = (enabled = true) => useQuery({ queryKey: ["customer", "searches"], queryFn: () => api<SavedSearch[]>("/me/searches"), enabled });
export const usePerformance = () => useQuery({ queryKey: ["dealer", "performance"], queryFn: () => api<ListingPerformance[]>("/dealers/me/performance") });
export const useFeatureRequests = () => useQuery({ queryKey: ["admin", "feature-requests"], queryFn: () => api<FeatureRequestRow[]>("/admin/feature-requests") });

/** A customer action (POST); refreshes the customer's lists on success. */
export function useCustomerAction<V, R = unknown>(request: (v: V) => { path: string; json?: unknown }) {
  const qc = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const mutation = useMutation({
    mutationFn: (v: V) => {
      const { path, json } = request(v);
      return api<R>(path, { method: "POST", json });
    },
    onSuccess: () => {
      setError(null);
      void qc.invalidateQueries({ queryKey: ["customer"] });
    },
    onError: (e: Error) => setError(e.message),
  });
  return { ...mutation, error, setError };
}

/** Days from today (local) to an ISO date; negative when it has passed. */
export function daysUntil(date: string | null, from = new Date()): number | null {
  if (!date) return null;
  const [y, m, d] = date.split("-").map(Number);
  const a = Date.UTC(y, m - 1, d);
  const b = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  return Math.round((a - b) / 86_400_000);
}
