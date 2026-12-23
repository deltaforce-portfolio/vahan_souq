"use client";
/**
 * Vahan Souq dropdown: replaces the browser's <select> so the open list matches the site.
 *
 * Look: a pill with an ink "knob" that turns signal-red when open; the list is an inspection-sheet card
 * (mono caption + count), each row on a tick ruler with a numbered index, and a red needle on the ruler
 * marks the chosen option. Long lists get a search field.
 *
 * Behaviour follows the WAI-ARIA listbox pattern: ↑/↓, Home/End, Enter/Space, Esc, Tab, and type-to-jump.
 * The panel is portalled and fixed-positioned so scrolling drawers and cards never clip it.
 */
import { Check, ChevronDown, Search } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils/format";

export interface DropdownOption {
  value: string;
  label: string;
}

interface DropdownProps {
  value: string;
  onChange: (value: string) => void;
  options: DropdownOption[];
  /** Accessible name (read out with the chosen value); also the caption at the top of the open list. */
  label: string;
  /** Shown when `value` matches no option. */
  placeholder?: string;
  /** field: grey pill on white cards · surface: white pill with a hairline · ghost: no fill, for bars that style themselves */
  variant?: "field" | "surface" | "ghost";
  size?: "sm" | "md";
  /** Shown before the value, e.g. an icon or a "Sort" prefix. */
  icon?: ReactNode;
  /** Adds a hidden input so the value posts with a native form. */
  name?: string;
  disabled?: boolean;
  /** Defaults to on for lists longer than 8. */
  searchable?: boolean;
  className?: string;
}

const SIZES = {
  sm: { trigger: "h-8 gap-2 pl-3 pr-1 text-xs pointer-coarse:h-11 pointer-coarse:pr-2 pointer-coarse:text-sm", knob: "h-6 w-6", row: "py-1.5 text-xs pointer-coarse:py-3 pointer-coarse:text-sm" },
  md: { trigger: "h-10 gap-2.5 pl-4 pr-1.5 text-sm pointer-coarse:h-11", knob: "h-7 w-7", row: "py-2 text-sm pointer-coarse:py-3" },
};

const VARIANTS = {
  field: "bg-background ring-1 ring-transparent hover:ring-foreground/15",
  surface: "bg-surface ring-1 ring-foreground/10 hover:ring-foreground/30",
  ghost: "bg-transparent",
};

const pad = (n: number) => String(n).padStart(2, "0");

export function Dropdown({
  value,
  onChange,
  options,
  label,
  placeholder = "Select",
  variant = "field",
  size = "md",
  icon,
  name,
  disabled,
  searchable,
  className,
}: DropdownProps) {
  const id = useId();
  const listId = `${id}-list`;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const typed = useRef({ text: "", at: 0 });

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [place, setPlace] = useState<{ style: CSSProperties; up: boolean; maxHeight: number } | null>(null);

  const canSearch = searchable ?? options.length > 8;
  const q = query.trim().toLowerCase();
  const shown = q ? options.filter((o) => o.label.toLowerCase().includes(q)) : options;
  const selected = options.find((o) => o.value === value);
  const s = SIZES[size];

  const measure = useCallback(() => {
    const r = triggerRef.current?.getBoundingClientRect();
    if (!r) return;
    const gap = 8;
    const below = window.innerHeight - r.bottom - gap * 2;
    const above = r.top - gap * 2;
    const up = below < 260 && above > below;
    const width = Math.max(r.width, 224);
    const left = Math.min(Math.max(gap, r.left), window.innerWidth - width - gap);
    setPlace({
      up,
      maxHeight: Math.max(160, Math.min(380, up ? above : below)),
      style: up ? { left, width, bottom: window.innerHeight - r.top + gap } : { left, width, top: r.bottom + gap },
    });
  }, []);

  function show() {
    if (disabled) return;
    setQuery("");
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    measure();
    setOpen(true);
  }

  const hide = useCallback((refocus = true) => {
    setOpen(false);
    if (refocus) triggerRef.current?.focus({ preventScroll: true });
  }, []);

  function pick(o: DropdownOption | undefined) {
    if (!o) return;
    if (o.value !== value) onChange(o.value);
    hide();
  }

  // While open: follow the trigger on scroll/resize, close on an outside press.
  useEffect(() => {
    if (!open) return;
    (canSearch ? searchRef.current : listRef.current)?.focus({ preventScroll: true });
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!panelRef.current?.contains(t) && !triggerRef.current?.contains(t)) hide(false);
    };
    window.addEventListener("scroll", measure, true);
    window.addEventListener("resize", measure);
    document.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("scroll", measure, true);
      window.removeEventListener("resize", measure);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open, canSearch, measure, hide]);

  useEffect(() => {
    if (open) document.getElementById(`${id}-o${active}`)?.scrollIntoView({ block: "nearest" });
  }, [open, active, id]);

  function onTriggerKey(e: KeyboardEvent) {
    if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      show();
    }
  }

  function onListKey(e: KeyboardEvent) {
    const last = shown.length - 1;
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActive((i) => Math.min(last, i + 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActive((i) => Math.max(0, i - 1));
        break;
      case "Home":
        e.preventDefault();
        setActive(0);
        break;
      case "End":
        e.preventDefault();
        setActive(last);
        break;
      case "Enter":
        e.preventDefault();
        pick(shown[active]);
        break;
      case " ":
        if (canSearch) break; // a space is part of the search text
        e.preventDefault();
        pick(shown[active]);
        break;
      case "Escape":
        e.preventDefault();
        hide();
        break;
      case "Tab":
        e.preventDefault();
        hide();
        break;
      default:
        if (!canSearch && e.key.length === 1) {
          const now = Date.now();
          const t = typed.current;
          t.text = (now - t.at > 600 ? "" : t.text) + e.key.toLowerCase();
          t.at = now;
          const hit = shown.findIndex((o) => o.label.toLowerCase().startsWith(t.text));
          if (hit >= 0) setActive(hit);
        }
    }
  }

  const activeId = shown[active] ? `${id}-o${active}` : undefined;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-label={`${label}: ${selected?.label ?? placeholder}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => (open ? hide() : show())}
        onKeyDown={onTriggerKey}
        className={cn(
          "group inline-flex w-full min-w-0 items-center rounded-full text-left text-foreground transition-[box-shadow,background-color] disabled:cursor-not-allowed disabled:opacity-50",
          s.trigger,
          VARIANTS[variant],
          open && variant !== "ghost" && "ring-foreground hover:ring-foreground",
          className,
        )}
      >
        {icon && <span className="flex shrink-0 items-center text-muted">{icon}</span>}
        <span className={cn("min-w-0 flex-1 truncate", !selected && "text-muted")}>{selected?.label ?? placeholder}</span>
        <span
          aria-hidden
          className={cn(
            "grid shrink-0 place-items-center rounded-full transition-[transform,background-color,color] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)]",
            s.knob,
            open ? "rotate-180 bg-accent text-white" : variant === "ghost" ? "bg-foreground/[0.07] group-hover:bg-foreground group-hover:text-white" : "bg-foreground text-white",
          )}
        >
          <ChevronDown className="h-3.5 w-3.5" />
        </span>
      </button>
      {name && <input type="hidden" name={name} value={value} />}

      {open &&
        place &&
        createPortal(
          <div
            ref={panelRef}
            style={place.style}
            className={cn(
              "dd-panel fixed z-[60] flex flex-col overflow-hidden rounded-[1.4rem] bg-surface text-foreground shadow-[0_28px_60px_-24px_rgba(0,0,0,0.5)] ring-1 ring-foreground/10",
              place.up ? "origin-bottom" : "origin-top",
            )}
          >
            <div className="flex items-center justify-between gap-3 border-b border-dashed border-foreground/15 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
              <span className="truncate">{label}</span>
              <span className="shrink-0 tabular-nums">
                {pad(shown.length)}
                <span className="opacity-50">/{pad(options.length)}</span>
              </span>
            </div>

            {canSearch && (
              <label className="mx-2 mt-2 flex h-9 shrink-0 items-center gap-2 rounded-full bg-background pointer-coarse:h-11 px-3 ring-1 ring-transparent focus-within:ring-foreground">
                <Search className="h-3.5 w-3.5 shrink-0 text-muted" aria-hidden />
                <input
                  ref={searchRef}
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActive(0);
                  }}
                  onKeyDown={onListKey}
                  placeholder={`Find ${label.toLowerCase()}`}
                  aria-label={`Filter ${label}`}
                  aria-controls={listId}
                  aria-activedescendant={activeId}
                  className="no-focus-ring min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted/70"
                />
              </label>
            )}

            <ul
              ref={listRef}
              id={listId}
              role="listbox"
              aria-label={label}
              tabIndex={-1}
              aria-activedescendant={canSearch ? undefined : activeId}
              onKeyDown={canSearch ? undefined : onListKey}
              style={{ maxHeight: place.maxHeight - (canSearch ? 92 : 40) }}
              className="no-focus-ring overflow-y-auto overscroll-contain p-1.5 outline-none"
            >
              {shown.map((o, i) => {
                const isSel = o.value === value;
                const isAct = i === active;
                return (
                  <li
                    key={o.value}
                    id={`${id}-o${i}`}
                    role="option"
                    aria-selected={isSel}
                    onMouseMove={() => i !== active && setActive(i)}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => pick(o)}
                    className={cn(
                      "flex cursor-pointer items-center gap-3 rounded-full pl-2.5 pr-3 transition-colors duration-100",
                      s.row,
                      isAct ? "bg-foreground text-white" : isSel ? "font-medium" : "text-foreground/85",
                    )}
                  >
                    {/* tick ruler; the red needle marks the chosen option */}
                    <span
                      aria-hidden
                      className={cn(
                        "relative h-5 w-2.5 shrink-0 bg-[repeating-linear-gradient(180deg,var(--tick)_0_1px,transparent_1px_4px)]",
                        isAct && "opacity-50",
                      )}
                    >
                      {isSel && <span className="absolute -inset-x-0.5 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-accent" />}
                    </span>
                    <span className={cn("w-5 shrink-0 font-mono text-[11px] tabular-nums", isAct ? "text-white/55" : "text-muted")}>
                      {pad(options.indexOf(o) + 1)}
                    </span>
                    <span className="min-w-0 flex-1 truncate">{o.label}</span>
                    {isSel && <Check className={cn("h-3.5 w-3.5 shrink-0", isAct ? "text-white" : "text-accent")} aria-hidden />}
                  </li>
                );
              })}
              {shown.length === 0 && (
                <li role="presentation" className="px-4 py-6 text-center font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                  No match for “{query.trim()}”
                </li>
              )}
            </ul>
          </div>,
          document.body,
        )}
    </>
  );
}
