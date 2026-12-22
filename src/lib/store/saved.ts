"use client";
import { createIdListStore } from "./id-list-store";

/** Shortlisted car ids, kept in this browser only. */
const saved = createIdListStore("vs-saved-cars");
export const toggleSaved = (id: string) => saved.toggle(id);
export const useSaved = () => saved.use();

/** Cars picked for side-by-side comparison (max 3). */
export const COMPARE_MAX = 3;
const compare = createIdListStore("vs-compare-cars", COMPARE_MAX);
export const toggleCompare = (id: string) => compare.toggle(id);
export const removeCompare = (id: string) => compare.remove(id);
export const clearCompare = () => compare.clear();
export const useCompare = () => compare.use();

/** Cars the buyer asked to be told about if the price drops. */
const alerts = createIdListStore("vs-price-alerts");
export const togglePriceAlert = (id: string) => alerts.toggle(id);
export const usePriceAlerts = () => alerts.use();
