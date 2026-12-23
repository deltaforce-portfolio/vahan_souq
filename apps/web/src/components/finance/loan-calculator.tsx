"use client";
/**
 * "Loan slip": an EMI estimate styled like the landing page's job card. Every input is the visitor's own
 * assumption (we don't quote rates), and the slip says so. The button opens the loan job card below,
 * pre-set to a new or used car loan.
 */
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { cn, emi, formatINR, formatPriceShort } from "@/lib/utils/format";
import { NumberField, RangeField } from "../common/ui";

const TENURES = [1, 2, 3, 4, 5, 6, 7];
const tag = "font-mono text-xs uppercase tracking-[0.18em] text-muted";

/** Reads ?price= and ?kind= (from a car page's "Get a loan for this car") as the starting values. Needs <Suspense>. */
export function LoanCalculator() {
  const sp = useSearchParams();
  const p = Number(sp.get("price"));
  const price = Number.isFinite(p) && p >= 50000 && p <= 50000000 ? Math.round(p) : 800000;
  const kind = sp.get("kind") === "NEW" ? "NEW" : "USED";
  return <Calculator key={`${price}|${kind}`} initialPrice={price} initialKind={kind} />;
}

function Calculator({ initialPrice, initialKind }: { initialPrice: number; initialKind: "USED" | "NEW" }) {
  const [kind, setKind] = useState<"USED" | "NEW">(initialKind);
  const [price, setPrice] = useState<number | null>(initialPrice);
  const [downPct, setDownPct] = useState(20);
  const [rate, setRate] = useState(10.5);
  const [years, setYears] = useState(5);

  const months = years * 12;
  const principal = Math.round((price ?? 0) * (1 - downPct / 100));
  const monthly = principal > 0 ? Math.round(emi(principal, rate, months)) : 0;
  const interest = Math.max(0, monthly * months - principal);
  const total = principal + interest;
  const principalShare = total > 0 ? (principal / total) * 100 : 100;

  return (
    <div className="rounded-[1.75rem] bg-surface shadow-[0_30px_60px_-34px_rgba(0,0,0,0.35)]">
      <div className="flex items-center justify-between border-b border-dashed border-foreground/20 px-6 py-4">
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em]">Loan slip</span>
        <span className={tag}>Estimate</span>
      </div>

      <div className="grid grid-cols-1 gap-5 px-5 py-6 sm:px-6">
        <fieldset className="flex gap-1 rounded-full bg-background p-1 text-sm font-medium">
          <legend className="sr-only">Car type</legend>
          {(
            [
              ["USED", "Used car"],
              ["NEW", "New car"],
            ] as const
          ).map(([value, label]) => (
            <label
              key={value}
              className={cn(
                "flex-1 cursor-pointer rounded-full py-2 text-center pointer-coarse:py-3 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent",
                kind === value ? "bg-foreground text-white" : "text-muted hover:text-foreground",
              )}
            >
              <input type="radio" name="loan-kind" value={value} checked={kind === value} onChange={() => setKind(value)} className="sr-only" />
              {label}
            </label>
          ))}
        </fieldset>

        <div>
          <p className={cn(tag, "mb-1.5")} aria-hidden>Car price</p>
          <NumberField label="Car price in rupees" unit="INR" value={price} onChange={setPrice} min={50000} max={50000000} step={50000} placeholder="Price of the car" />
        </div>

        <RangeField label="Down payment" value={downPct} min={0} max={80} step={5} display={`${downPct}% · ${formatPriceShort(Math.round(((price ?? 0) * downPct) / 100))}`} onChange={setDownPct} />
        <RangeField label="Interest rate (your guess)" value={rate} min={7} max={18} step={0.25} display={`${rate}% a year`} onChange={setRate} />

        <fieldset>
          <legend className={tag}>Tenure</legend>
          <div className="mt-1.5 grid grid-cols-7 gap-1 rounded-full bg-background p-1">
            {TENURES.map((y) => (
              <label
                key={y}
                title={`${y} year${y > 1 ? "s" : ""}`}
                className={cn(
                  "cursor-pointer rounded-full py-1.5 text-center pointer-coarse:py-3 font-mono text-xs font-semibold transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent",
                  years === y ? "bg-foreground text-white" : "text-muted hover:text-foreground",
                )}
              >
                <input type="radio" name="loan-years" value={y} checked={years === y} onChange={() => setYears(y)} className="sr-only" aria-label={`${y} year${y > 1 ? "s" : ""}`} />
                {y}y
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      {/* result: the bottom of the slip */}
      <div className="border-t border-dashed border-foreground/20 px-6 pb-6 pt-5" aria-live="polite">
        <p className={tag}>Monthly EMI</p>
        <p className="mt-1 font-mono text-[clamp(2.4rem,5vw,3.2rem)] font-bold leading-none tracking-[-0.05em]">
          {monthly > 0 ? formatINR(monthly) : "—"}
          <span className="ml-1 font-sans text-base font-normal tracking-normal text-muted">/month</span>
        </p>

        <div className="mt-5 flex h-3 overflow-hidden rounded-full bg-[repeating-linear-gradient(90deg,var(--tick)_0_1px,transparent_1px_4px)]" role="presentation">
          <span className="h-full bg-foreground transition-[width] duration-300" style={{ width: `${principalShare}%` }} />
          <span className="h-full flex-1 bg-accent transition-[width] duration-300" />
        </div>
        <dl className="mt-3 grid grid-cols-3 gap-3 text-sm">
          <div>
            <dt className="flex items-center gap-1.5 text-xs text-muted"><span className="h-2 w-2 rounded-full bg-foreground" aria-hidden />Loan amount</dt>
            <dd className="mt-0.5 font-medium tabular-nums">{formatPriceShort(principal)}</dd>
          </div>
          <div>
            <dt className="flex items-center gap-1.5 text-xs text-muted"><span className="h-2 w-2 rounded-full bg-accent" aria-hidden />Interest</dt>
            <dd className="mt-0.5 font-medium tabular-nums">{formatPriceShort(interest)}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">You pay in all</dt>
            <dd className="mt-0.5 font-medium tabular-nums">{formatPriceShort(total)}</dd>
          </div>
        </dl>

        <Link
          href={`/loans?service=LOAN_${kind}#book`}
          scroll={false}
          onClick={() => document.getElementById("book")?.scrollIntoView({ behavior: "smooth" })}
          className="group mt-6 flex h-14 w-full items-center justify-between rounded-full bg-accent pl-6 pr-1.5 font-semibold text-white transition-colors hover:bg-accent-hover"
        >
          Ask for a {kind === "NEW" ? "new" : "used"} car loan
          <span className="grid h-11 w-11 place-items-center rounded-full bg-white/15 transition-transform group-hover:translate-x-0.5"><ArrowRight className="h-5 w-5" aria-hidden /></span>
        </Link>
        <p className="mt-3 text-xs text-muted">An estimate from your own numbers, not an offer. The lender sets the final rate and amount.</p>
      </div>
    </div>
  );
}
