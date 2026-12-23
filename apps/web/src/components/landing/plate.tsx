"use client";
/**
 * Indian high-security number plate (white plate, blue "IND" strip) used as an input.
 * The plate keeps its real-world colours in dark mode, so it uses fixed hex values, not theme tokens
 * (the dark theme remaps Tailwind's white).
 */
import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { forwardRef, useId, useState, type FormEvent, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils/format";
import { REG_RE, type ServiceId } from "@/lib/schemas/service-request";

export const PlateInput = forwardRef<HTMLInputElement, Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & { scale?: "lg" | "md"; invalid?: boolean }>(function PlateInput(
  { scale = "md", invalid, className, ...props },
  ref,
) {
  return (
    <div
      className={cn(
        "flex items-stretch overflow-hidden rounded-[10px] border-[3px] bg-[#fbfbf8] text-[#111] shadow-[inset_0_0_0_2px_#fbfbf8,inset_0_0_0_3.5px_#111]",
        invalid ? "border-danger" : "border-[#111]",
        "focus-within:outline focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-accent",
        className,
      )}
    >
      <span className={cn("flex shrink-0 flex-col items-center justify-center gap-1 bg-[#1f4ea3] text-[#fff]", scale === "lg" ? "w-12" : "w-9")} aria-hidden>
        <span className={cn("rounded-full border border-white/70 bg-[radial-gradient(circle,#d9dde6_0_35%,#8a93a6_70%)]", scale === "lg" ? "h-5 w-5" : "h-3.5 w-3.5")} />
        <span className={cn("font-mono font-bold leading-none tracking-wider", scale === "lg" ? "text-[11px]" : "text-[9px]")}>IND</span>
      </span>
      <input
        ref={ref}
        autoCapitalize="characters"
        autoComplete="off"
        spellCheck={false}
        className={cn(
          "no-focus-ring w-full min-w-0 bg-transparent px-3 font-mono font-bold uppercase tracking-[0.08em] outline-none placeholder:text-[#111]/25",
          scale === "lg" ? "h-16 text-[clamp(1.25rem,2.2vw,1.85rem)]" : "h-12 text-xl",
        )}
        {...props}
      />
    </div>
  );
});

export interface PlateKind {
  service: ServiceId;
  label: string;
  /** Caption above the plate for this choice. */
  plateLabel: string;
}

const PDI_KINDS: readonly PlateKind[] = [
  { service: "PDI_USED", label: "Used car", plateLabel: "Registration number" },
  { service: "PDI_NEW", label: "New car", plateLabel: "Registration (if allotted)" },
];

/**
 * Hero form: type the plate, pick one of two services, and continue with both filled in. A PDI goes to the
 * online booking page (/book); other services go to the call-back job card (#book on `path`).
 */
export function PlateStart({ kinds = PDI_KINDS, cta = "Book the 260-point check", path = "/" }: { kinds?: readonly PlateKind[]; cta?: string; path?: string } = {}) {
  const router = useRouter();
  const id = useId();
  const [reg, setReg] = useState("");
  const [kind, setKind] = useState<ServiceId>(kinds[0].service);
  const [error, setError] = useState<string | null>(null);
  const current = kinds.find((k) => k.service === kind) ?? kinds[0];

  function submit(e: FormEvent) {
    e.preventDefault();
    const clean = reg.toUpperCase().replace(/[\s-]/g, "");
    if (clean && !REG_RE.test(clean)) return setError("That doesn't look like a registration number. Try TN 38 AB 1234, or leave it empty.");
    setError(null);
    const q = new URLSearchParams({ service: kind });
    if (clean) q.set("reg", clean);
    if (kind === "PDI_USED" || kind === "PDI_NEW") return router.push(`/book?${q}`);
    router.push(`${path}?${q}#book`, { scroll: false });
    document.getElementById("book")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <form onSubmit={submit} noValidate className="w-full">
      <fieldset className="mb-4 flex gap-1 rounded-full bg-background p-1 text-sm font-medium" aria-label="Car type">
        {kinds.map(({ service: value, label }) => (
          <label key={value} className={cn("flex-1 cursor-pointer rounded-full py-2 text-center pointer-coarse:py-3 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent", kind === value ? "bg-foreground text-white" : "text-muted hover:text-foreground")}>
            <input type="radio" name="kind" value={value} checked={kind === value} onChange={() => setKind(value)} className="sr-only" />
            {label}
          </label>
        ))}
      </fieldset>
      <label htmlFor={id} className="mb-2 block font-mono text-xs uppercase tracking-[0.18em] text-muted">
        {current.plateLabel}
      </label>
      <PlateInput id={id} scale="lg" value={reg} onChange={(e) => setReg(e.target.value)} placeholder="TN 38 AB 1234" maxLength={14} invalid={!!error} aria-invalid={!!error || undefined} aria-describedby={error ? `${id}-err` : undefined} />
      {error && <p id={`${id}-err`} className="mt-2 text-xs text-danger">{error}</p>}
      <button type="submit" className="group mt-4 flex h-14 w-full items-center justify-between rounded-full bg-accent pl-6 pr-1.5 font-semibold text-white transition-colors hover:bg-accent-hover">
        {cta}
        <span className="grid h-11 w-11 place-items-center rounded-full bg-white/15 transition-transform group-hover:translate-x-0.5"><ArrowRight className="h-5 w-5" aria-hidden /></span>
      </button>
    </form>
  );
}
