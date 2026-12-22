"use client";
/**
 * Test-drive time picker: a day chip (the next 7 days) and an hour chip. The value is a local
 * "YYYY-MM-DDTHH:mm" string, the same shape the old datetime-local input gave. It is a preference only:
 * the dealer confirms the actual time.
 */
import { useState } from "react";
import { localDate } from "@/lib/api/extras";
import { cn } from "@/lib/utils/format";

const HOURS = [10, 11, 12, 14, 15, 16, 17, 18];
const chip = "inline-flex h-10 shrink-0 items-center rounded-full border px-3.5 text-[13px] transition-colors";
const on = "border-foreground bg-foreground text-white";
const off = "border-foreground/15 hover:border-foreground/40";

function days(): Date[] {
  const out: Date[] = [];
  const d = new Date();
  for (let i = 1; i <= 7; i++) out.push(new Date(d.getFullYear(), d.getMonth(), d.getDate() + i));
  return out;
}

export function TestDriveSlots({ value, onChange }: { value?: string; onChange: (v: string) => void }) {
  const [list] = useState(days);
  const [day, setDay] = useState(() => value?.slice(0, 10) ?? "");
  const hour = value && value.slice(0, 10) === day ? Number(value.slice(11, 13)) : null;

  return (
    <div className="grid gap-2 sm:col-span-2">
      <p className="px-1 text-xs text-muted">Pick a day and a time that suits you. The dealer confirms it.</p>
      <div className="no-scrollbar flex gap-1.5 overflow-x-auto" role="radiogroup" aria-label="Test drive day">
        {list.map((d) => {
          const key = localDate(d);
          const active = key === day;
          return (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => {
                setDay(key);
                if (hour != null) onChange(`${key}T${String(hour).padStart(2, "0")}:00`);
              }}
              className={cn(chip, active ? on : off)}
            >
              {d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}
            </button>
          );
        })}
      </div>
      {day && (
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto" role="radiogroup" aria-label="Test drive time">
          {HOURS.map((h) => (
            <button
              key={h}
              type="button"
              role="radio"
              aria-checked={hour === h}
              onClick={() => onChange(`${day}T${String(h).padStart(2, "0")}:00`)}
              className={cn(chip, "tabular-nums", hour === h ? on : off)}
            >
              {h > 12 ? `${h - 12} pm` : h === 12 ? "12 pm" : `${h} am`}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
