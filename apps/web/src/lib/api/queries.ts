"use client";
import { useQuery } from "@tanstack/react-query";
import { api, qs } from "./api";
import type { BodyType, Brand, CarCard, City, Model, Paginated, Testimonial } from "../types";

const DAY = 24 * 3600_000;

export const useBrands = () => useQuery({ queryKey: ["brands"], queryFn: () => api<Brand[]>("/masters/brands"), staleTime: DAY });
export const useCities = () => useQuery({ queryKey: ["cities"], queryFn: () => api<City[]>("/masters/cities"), staleTime: DAY });
export const useBodyTypes = () => useQuery({ queryKey: ["body-types"], queryFn: () => api<BodyType[]>("/masters/body-types"), staleTime: DAY });
export const useModels = (brandId?: string) =>
  useQuery({ queryKey: ["models", brandId], queryFn: () => api<Model[]>(`/masters/models${qs({ brandId })}`), enabled: !!brandId, staleTime: DAY });

export const useCarSearch = (params: Record<string, string | number | boolean | undefined>) =>
  useQuery({ queryKey: ["cars", params], queryFn: () => api<Paginated<CarCard>>(`/public/vehicles${qs(params)}`), placeholderData: (prev) => prev });

export const useTestimonials = () => useQuery({ queryKey: ["testimonials"], queryFn: () => api<Testimonial[]>("/public/testimonials"), staleTime: DAY });

export interface Variant { id: string; name: string; fuelType: string; transmission: string }
export const useVariants = (modelId?: string) =>
  useQuery({ queryKey: ["variants", modelId], queryFn: () => api<Variant[]>(`/masters/variants${qs({ modelId })}`), enabled: !!modelId, staleTime: DAY });
