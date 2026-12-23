import type { ReactNode } from "react";
import { cn } from "@/lib/utils/format";

/** A block that scrolls sideways on narrow screens (wide tables). It takes focus, so the arrow keys can scroll it too. */
export function ScrollArea({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <div role="region" aria-label={label} tabIndex={0} className={cn("relative overflow-x-auto", className)}>
      {children}
    </div>
  );
}
