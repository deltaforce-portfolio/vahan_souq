import { cn } from "@/lib/utils/format";

/** Stands where a button will be once the feature opens. Plain text on purpose: there is nothing to press yet. */
export function SoonPill({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex h-14 items-center justify-center gap-2.5 rounded-full border border-dashed border-foreground/40 px-6 font-semibold", className)}>
      <span className="h-2 w-2 rounded-full bg-accent" aria-hidden />
      Coming soon
    </span>
  );
}
