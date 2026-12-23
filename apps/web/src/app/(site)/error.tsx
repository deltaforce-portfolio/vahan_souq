"use client";
import { useEffect, useState } from "react";
import { House, RotateCw } from "lucide-react";
import { OhNoo, SketchButton, SketchLink } from "@/components/common/feedback/oh-noo";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  const [reloading, setReloading] = useState(false);
  useEffect(() => {
    console.error(error);
  }, [error]);
  const digest = error instanceof Error && "digest" in error ? String((error as Error & { digest?: string }).digest ?? "") : "";

  return (
    <OhNoo message="You’ve caught us at a bad time. Something broke on our side. Give it another go in a moment.">
      <SketchButton
        tone="primary"
        disabled={reloading}
        onClick={() => {
          setReloading(true);
          retry();
          // if the soft retry doesn't clear it, fall back to a full reload
          setTimeout(() => window.location.reload(), 1200);
        }}
      >
        <RotateCw className={reloading ? "h-4 w-4 animate-spin" : "h-4 w-4"} aria-hidden /> {reloading ? "Reloading…" : "Reload"}
      </SketchButton>
      <SketchLink href="/">
        <House className="h-4 w-4" aria-hidden /> Back home
      </SketchLink>
      {digest && <p className="w-full text-xs text-muted">Error code {digest}</p>}
    </OhNoo>
  );
}
