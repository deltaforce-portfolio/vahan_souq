"use client";
/**
 * Numeric pill input that matches the Dropdown: same pill, with an ink unit chip where the dropdown has its knob.
 * Digits only; shows en-IN grouping (1,20,000) when not focused and plain digits while editing so the caret
 * never jumps. ↑/↓ step by `step`; the value is clamped to [min, max] on blur. `null` means empty.
 */
import { useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils/format";

interface NumberFieldProps {
  value: number | null;
  onChange: (value: number | null) => void;
  label: string;
  unit?: string;
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
  size?: "sm" | "md";
  className?: string;
}

const SIZES = {
  sm: { box: "h-8 pl-3 pr-1 text-xs pointer-coarse:h-11", chip: "h-6 px-2" },
  md: { box: "h-10 pl-4 pr-1.5 text-sm pointer-coarse:h-11", chip: "h-7 px-2.5" },
};

export function NumberField({ value, onChange, label, unit, min = 0, max = Number.MAX_SAFE_INTEGER, step = 1, placeholder, size = "md", className }: NumberFieldProps) {
  const [focused, setFocused] = useState(false);
  const clamp = (n: number) => Math.min(max, Math.max(min, n));
  const shown = value == null ? "" : focused ? String(value) : value.toLocaleString("en-IN");
  const s = SIZES[size];

  function onKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    const dir = e.key === "ArrowUp" ? 1 : -1;
    onChange(clamp((value ?? min) + dir * step * (e.shiftKey ? 10 : 1)));
  }

  return (
    <label
      className={cn(
        "flex w-full min-w-0 cursor-text items-center gap-2 rounded-full bg-background ring-1 ring-transparent transition-shadow hover:ring-foreground/15 focus-within:ring-foreground focus-within:hover:ring-foreground",
        s.box,
        className,
      )}
    >
      <input
        type="text"
        inputMode="numeric"
        autoComplete="off"
        aria-label={label}
        placeholder={placeholder}
        value={shown}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false);
          if (value != null) onChange(clamp(value));
        }}
        onKeyDown={onKey}
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, "").slice(0, 15);
          onChange(digits ? Number(digits) : null);
        }}
        className="no-focus-ring min-w-0 flex-1 self-stretch bg-transparent tabular-nums pointer-coarse:text-base text-foreground outline-none placeholder:text-muted/70"
      />
      {unit && (
        <span aria-hidden className={cn("grid shrink-0 place-items-center rounded-full bg-foreground font-mono text-[10px] uppercase tracking-[0.15em] text-white", s.chip)}>
          {unit}
        </span>
      )}
    </label>
  );
}
