"use client";
import { useState } from "react";
import { emi, formatINR } from "@/lib/utils/format";
import { Card } from "../common/ui";

export function EmiCalculator({ price }: { price: number }) {
  const [downPct, setDownPct] = useState(20);
  const [rate, setRate] = useState(10.5);
  const [months, setMonths] = useState(60);
  const principal = Math.round(price * (1 - downPct / 100));
  const monthly = emi(principal, rate, months);
  const totalInterest = monthly * months - principal;

  return (
    <Card className="p-5">
      <h2 className="text-lg font-semibold">EMI calculator</h2>
      <p className="mt-1 text-3xl font-bold text-brand">{formatINR(Math.round(monthly))}<span className="text-base font-medium text-muted">/month</span></p>
      <div className="mt-4 space-y-4 text-sm">
        <Slider label="Down payment" value={downPct} min={0} max={80} step={5} display={`${downPct}% · ${formatINR(Math.round(price * downPct / 100))}`} onChange={setDownPct} />
        <Slider label="Interest rate" value={rate} min={7} max={18} step={0.25} display={`${rate}% p.a.`} onChange={setRate} />
        <Slider label="Tenure" value={months} min={12} max={84} step={12} display={`${months / 12} years`} onChange={setMonths} />
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-2 border-t border-border pt-3 text-sm">
        <dt className="text-muted">Loan amount</dt>
        <dd className="text-right font-medium">{formatINR(principal)}</dd>
        <dt className="text-muted">Total interest</dt>
        <dd className="text-right font-medium">{formatINR(Math.round(totalInterest))}</dd>
      </dl>
      <p className="mt-3 text-xs text-muted">Indicative only. Final rate depends on the lender.</p>
    </Card>
  );
}

function Slider({ label, value, min, max, step, display, onChange }: { label: string; value: number; min: number; max: number; step: number; display: string; onChange: (v: number) => void }) {
  const id = `emi-${label.replace(/\s/g, "-").toLowerCase()}`;
  return (
    <div>
      <div className="mb-1 flex justify-between">
        <label htmlFor={id} className="font-medium">{label}</label>
        <span className="text-muted">{display}</span>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-[var(--accent)]" />
    </div>
  );
}
