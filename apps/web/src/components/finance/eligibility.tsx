"use client";
/**
 * "How much can I borrow?": a rough loan ceiling from take-home pay and existing EMIs, then a link to cars
 * in that budget. The share of income that may go to EMIs is the visitor's own setting (lenders each use
 * their own limit), so nothing here is a lender's rule or an offer.
 */
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { emi, formatINR, formatPriceShort } from "@/lib/utils/format";
import { NumberField, RangeField } from "../common/ui";

const tag = "font-mono text-xs uppercase tracking-[0.18em] text-muted";

/** Loan amount whose EMI equals `monthly` at `rate`% a year over `months` (inverse of emi()). */
export function principalFor(monthly: number, rate: number, months: number) {
  if (monthly <= 0) return 0;
  const unit = emi(100000, rate, months) / 100000; // EMI per rupee borrowed
  return Math.floor(monthly / unit);
}

export function EligibilityChecker() {
  const [income, setIncome] = useState<number | null>(60000);
  const [existing, setExisting] = useState<number | null>(0);
  const [share, setShare] = useState(40);
  const [rate, setRate] = useState(10.5);
  const [years, setYears] = useState(5);

  const room = Math.max(0, Math.round(((income ?? 0) * share) / 100 - (existing ?? 0)));
  const loan = Math.floor(principalFor(room, rate, years * 12) / 10000) * 10000;
  // assume a 20% down payment on top of the loan
  const carBudget = Math.floor(loan / 0.8 / 10000) * 10000;

  return (
    <div className="grid grid-cols-1 gap-6 rounded-[1.75rem] bg-surface p-6 lg:grid-cols-[1fr_0.9fr] lg:p-8">
      <div className="grid grid-cols-1 gap-5">
        <div>
          <p className={`${tag} mb-1.5`} aria-hidden>Take-home pay a month</p>
          <NumberField label="Take-home pay a month, in rupees" unit="INR" value={income} onChange={setIncome} min={0} max={10000000} step={5000} placeholder="Monthly take-home pay" />
        </div>
        <div>
          <p className={`${tag} mb-1.5`} aria-hidden>EMIs you already pay</p>
          <NumberField label="EMIs you already pay each month, in rupees" unit="INR" value={existing} onChange={setExisting} min={0} max={10000000} step={1000} placeholder="0 if none" />
        </div>
        <RangeField label="Share of pay for EMIs" value={share} min={20} max={60} step={5} display={`${share}%`} onChange={setShare} />
        <RangeField label="Interest rate (your guess)" value={rate} min={7} max={18} step={0.25} display={`${rate}% a year`} onChange={setRate} />
        <RangeField label="Tenure" value={years} min={1} max={7} step={1} display={`${years} year${years > 1 ? "s" : ""}`} onChange={setYears} />
      </div>

      <div className="flex flex-col justify-between gap-6 rounded-[1.4rem] bg-background p-6" aria-live="polite">
        <div>
          <p className={tag}>You could borrow about</p>
          <p className="mt-1 font-mono text-[clamp(2.2rem,5vw,3rem)] font-bold leading-none tracking-[-0.05em]">{loan > 0 ? formatPriceShort(loan) : "—"}</p>
          <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-xs text-muted">Room for a new EMI</dt>
              <dd className="mt-0.5 font-medium tabular-nums">{room > 0 ? `${formatINR(room)}/mo` : "None"}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Car budget with 20% down</dt>
              <dd className="mt-0.5 font-medium tabular-nums">{carBudget > 0 ? formatPriceShort(carBudget) : "—"}</dd>
            </div>
          </dl>
          {room <= 0 && (income ?? 0) > 0 && <p className="mt-4 text-sm text-muted">Your current EMIs already use this share of your pay. Try a longer tenure, or come back once a loan is closed.</p>}
        </div>
        <div>
          {carBudget > 0 && (
            <Link href={`/used-cars?maxPrice=${carBudget}&sort=price_desc`} className="group inline-flex h-12 items-center gap-2 rounded-full bg-foreground pl-5 pr-1.5 font-semibold text-white">
              Cars up to {formatPriceShort(carBudget)}
              <span className="grid h-9 w-9 place-items-center rounded-full bg-white/15 transition-transform group-hover:translate-x-0.5"><ArrowUpRight className="h-4 w-4" aria-hidden /></span>
            </Link>
          )}
          <p className="mt-3 text-xs text-muted">A rough guide from your own numbers. Each lender sets its own limit after checking your income, credit history and documents.</p>
        </div>
      </div>
    </div>
  );
}
