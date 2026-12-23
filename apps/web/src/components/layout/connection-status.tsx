"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { RotateCw, Wifi, X } from "lucide-react";
import { OhNoo, SketchButton } from "../common/feedback/oh-noo";
import { useDialog } from "../common/ui/use-dialog";

function subscribe(fn: () => void) {
  window.addEventListener("online", fn);
  window.addEventListener("offline", fn);
  return () => {
    window.removeEventListener("online", fn);
    window.removeEventListener("offline", fn);
  };
}
const useOnline = () => useSyncExternalStore(subscribe, () => navigator.onLine, () => true);

/** Full-screen "connection lost" screen while the browser is offline, and a short note when it's back. */
export function ConnectionStatus() {
  const online = useOnline();
  const [dismissed, setDismissed] = useState(false);
  const [nudge, setNudge] = useState(0);
  const [back, setBack] = useState(false);
  const wasOffline = useRef(false);

  useEffect(() => {
    if (!online) {
      wasOffline.current = true;
      return;
    }
    if (!wasOffline.current) return;
    wasOffline.current = false;
    // reset for next time and show a short "back online" note (callbacks, not synchronous in the effect body)
    const show = setTimeout(() => { setDismissed(false); setBack(true); }, 0);
    const hide = setTimeout(() => setBack(false), 3000);
    return () => { clearTimeout(show); clearTimeout(hide); };
  }, [online]);

  const dialog = useDialog<HTMLDivElement>(!online && !dismissed, () => setDismissed(true));

  if (online || dismissed) {
    return back ? (
      <p role="status" className="fixed inset-x-0 top-4 z-[70] mx-auto flex w-fit items-center gap-2 rounded-full border-2 border-foreground bg-surface px-4 py-2 text-sm font-semibold shadow-[3px_3px_0_0_var(--foreground)]">
        <Wifi className="h-4 w-4" aria-hidden /> Back online
      </p>
    ) : null;
  }

  return (
    <div ref={dialog} tabIndex={-1} role="alertdialog" aria-modal="true" aria-labelledby="offline-title" className="no-focus-ring fixed inset-0 z-[70] overflow-y-auto bg-background">
      <button onClick={() => setDismissed(true)} aria-label="Keep browsing offline" className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full border-2 border-foreground bg-surface">
        <X className="h-5 w-5" />
      </button>
      <OhNoo titleId="offline-title" message="We lost the connection. Check your Wi-Fi or mobile data, then try again.">
          <SketchButton
            key={nudge}
            tone="primary"
            className={nudge ? "animate-nudge" : undefined}
            onClick={() => (navigator.onLine ? window.location.reload() : setNudge((n) => n + 1))}
          >
            <RotateCw className="h-4 w-4" aria-hidden /> Reload
          </SketchButton>
          <SketchButton onClick={() => setDismissed(true)}>Keep browsing</SketchButton>
          {nudge > 0 && <p className="w-full text-sm text-muted" aria-live="polite">Still offline. We’ll reconnect as soon as the network is back.</p>}
        </OhNoo>
    </div>
  );
}
