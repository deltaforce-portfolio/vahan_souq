"use client";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useBrands, useCities } from "@/lib/queries";
import { BUDGETS } from "@/lib/constants";
import { qs } from "@/lib/api";
import { Button, Select } from "../ui";

export function HomeSearch() {
  const router = useRouter();
  const brands = useBrands();
  const cities = useCities();
  const [brandId, setBrandId] = useState("");
  const [budget, setBudget] = useState("");
  const [citySlug, setCitySlug] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();
    const b = budget ? BUDGETS[Number(budget)] : undefined;
    router.push(`/used-cars${qs({ brandIds: brandId, citySlug, minPrice: b && "min" in b ? b.min : undefined, maxPrice: b && "max" in b ? b.max : undefined })}`);
  }

  return (
    <form onSubmit={submit} className="grid gap-3 rounded-2xl bg-white p-4 shadow-xl sm:grid-cols-[1fr_1fr_1fr_auto]">
      <Select aria-label="Brand" value={brandId} onChange={(e) => setBrandId(e.target.value)}>
        <option value="">Any brand</option>
        {brands.data?.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
      </Select>
      <Select aria-label="Budget" value={budget} onChange={(e) => setBudget(e.target.value)}>
        <option value="">Any budget</option>
        {BUDGETS.map((b, i) => <option key={b.label} value={i}>{b.label}</option>)}
      </Select>
      <Select aria-label="City" value={citySlug} onChange={(e) => setCitySlug(e.target.value)}>
        <option value="">All cities</option>
        {cities.data?.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
      </Select>
      <Button type="submit" size="lg" className="h-10">
        <Search className="h-4 w-4" aria-hidden /> Search cars
      </Button>
    </form>
  );
}
