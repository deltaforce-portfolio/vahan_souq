"use client";
/**
 * Slider in the site's gauge style: a tick-ruler track with an ink fill up to the value and a thumb with a
 * signal-red centre (see .vs-range in globals.css). Label and the formatted value sit above it.
 */
import { useId, type CSSProperties } from "react";

interface RangeFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  /** The value as people read it, e.g. "20% · ₹1.6 L". */
  display: string;
  onChange: (value: number) => void;
}

export function RangeField({ label, value, min, max, step, display, onChange }: RangeFieldProps) {
  const id = useId();
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">{label}</label>
        <span className="text-sm font-medium tabular-nums">{display}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={display}
        onChange={(e) => onChange(Number(e.target.value))}
        className="vs-range"
        style={{ "--pct": `${pct}%` } as CSSProperties}
      />
    </div>
  );
}
