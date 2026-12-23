"use client";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useBrands, useCities } from "@/lib/api/queries";
import { BUDGETS } from "@/lib/config/constants";
import { qs } from "@/lib/api/api";
import { Button, Dropdown } from "../common/ui";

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
      <Dropdown label="Brand" value={brandId} onChange={setBrandId} options={[{ value: "", label: "Any brand" }, ...(brands.data?.map((b) => ({ value: b.id, label: b.name })) ?? [])]} />
      <Dropdown label="Budget" value={budget} onChange={setBudget} options={[{ value: "", label: "Any budget" }, ...BUDGETS.map((b, i) => ({ value: String(i), label: b.label }))]} />
      <Dropdown label="City" value={citySlug} onChange={setCitySlug} options={[{ value: "", label: "All cities" }, ...(cities.data?.map((c) => ({ value: c.slug, label: c.name })) ?? [])]} />
      <Button type="submit" size="lg" className="h-10">
        <Search className="h-4 w-4" aria-hidden /> Search cars
      </Button>
    </form>
  );
}
