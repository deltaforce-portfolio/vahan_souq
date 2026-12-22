"use client";
/** Form pieces for the auth pages: floating-label fields, OTP boxes, password strength, buttons. */
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { forwardRef, useId, useRef, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils/format";

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  hint?: ReactNode;
  prefix?: ReactNode;
  suffix?: ReactNode;
};

/** Input with a label that sits inside the box and floats up when there's a value or focus. */
export const FloatField = forwardRef<HTMLInputElement, FieldProps>(function FloatField({ label, error, hint, prefix, suffix, className, id, ...props }, ref) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <div className={className}>
      <div
        className={cn(
          "group relative flex h-14 items-stretch rounded-2xl border bg-surface transition-colors focus-within:border-foreground focus-within:ring-4 focus-within:ring-foreground/10",
          error ? "border-danger" : "border-foreground/15 hover:border-foreground/35",
          props.disabled && "opacity-60",
        )}
      >
        {prefix && <span className="flex items-center border-r border-foreground/10 pl-4 pr-3 text-[15px] text-muted">{prefix}</span>}
        <div className="relative flex-1">
          <input
            ref={ref}
            id={fid}
            placeholder=" "
            aria-invalid={!!error || undefined}
            aria-describedby={error ? `${fid}-err` : hint ? `${fid}-hint` : undefined}
            className="peer h-full w-full rounded-2xl bg-transparent px-4 pb-1.5 pt-5 text-[15px] outline-none no-focus-ring disabled:cursor-not-allowed"
            {...props}
          />
          <label
            htmlFor={fid}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[15px] text-muted transition-all peer-focus:top-3.5 peer-focus:text-[11px] peer-[:not(:placeholder-shown)]:top-3.5 peer-[:not(:placeholder-shown)]:text-[11px]"
          >
            {label}
          </label>
        </div>
        {suffix && <span className="flex items-center pr-2">{suffix}</span>}
      </div>
      {error ? (
        <p id={`${fid}-err`} className="mt-1.5 px-1 text-xs text-danger">{error}</p>
      ) : hint ? (
        <p id={`${fid}-hint`} className="mt-1.5 px-1 text-xs text-muted">{hint}</p>
      ) : null}
    </div>
  );
});

export const PasswordField = forwardRef<HTMLInputElement, Omit<FieldProps, "type" | "suffix">>(function PasswordField(props, ref) {
  const [show, setShow] = useState(false);
  return (
    <FloatField
      ref={ref}
      type={show ? "text" : "password"}
      suffix={
        <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} className="grid h-10 w-10 place-items-center rounded-xl text-muted hover:bg-background hover:text-foreground">
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      }
      {...props}
    />
  );
});

/** Six separate digit boxes; supports typing, backspace, arrow keys and pasting the whole code. */
export function OtpInput({ value, onChange, length = 6, error, autoFocus, label = "One-time code" }: { value: string; onChange: (v: string) => void; length?: number; error?: string; autoFocus?: boolean; label?: string }) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length }, (_, i) => value[i] ?? "");
  const focus = (i: number) => refs.current[Math.max(0, Math.min(length - 1, i))]?.focus();

  function set(i: number, d: string) {
    const next = digits.slice();
    next[i] = d;
    onChange(next.join("").slice(0, length));
  }

  return (
    <fieldset>
      <legend className="mb-2 px-1 text-xs text-muted">{label}</legend>
      <div className="flex gap-2 sm:gap-2.5">
        {digits.map((d, i) => (
          <input
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            value={d}
            inputMode="numeric"
            autoComplete={i === 0 ? "one-time-code" : "off"}
            autoFocus={autoFocus && i === 0}
            aria-label={`Digit ${i + 1}`}
            onChange={(e) => {
              let v = e.target.value.replace(/\D/g, "");
              // typing over a filled box: keep just the new digit
              if (d && v.length === 2) v = v[0] === d ? v[1] : v[0];
              // a whole code arriving at once (SMS autofill, keyboard suggestion): spread it across the boxes
              if (v.length > 1) {
                onChange((digits.slice(0, i).join("") + v).slice(0, length));
                focus(i + v.length);
                return;
              }
              set(i, v);
              if (v) focus(i + 1);
            }}
            onKeyDown={(e) => {
              if (e.key === "Backspace" && !d) {
                e.preventDefault();
                set(i - 1, "");
                focus(i - 1);
              } else if (e.key === "ArrowLeft") focus(i - 1);
              else if (e.key === "ArrowRight") focus(i + 1);
            }}
            onPaste={(e) => {
              const v = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
              if (!v) return;
              e.preventDefault();
              onChange(v);
              focus(v.length);
            }}
            className={cn(
              "h-14 w-full min-w-0 rounded-2xl border bg-surface text-center text-xl font-medium outline-none transition-colors focus:border-foreground",
              error ? "border-danger" : d ? "border-foreground/40" : "border-foreground/15",
            )}
          />
        ))}
      </div>
      {error && <p className="mt-1.5 px-1 text-xs text-danger">{error}</p>}
    </fieldset>
  );
}

export function passwordScore(pw: string) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 12) s++;
  return s;
}

export function StrengthMeter({ password }: { password: string }) {
  const s = passwordScore(password);
  const label = ["Too short", "Weak", "Fair", "Good", "Strong"][s];
  return (
    <div className="mt-2 flex items-center gap-3 px-1" aria-live="polite">
      <div className="flex flex-1 gap-1">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={cn("h-1 flex-1 rounded-full transition-colors", i < s ? (s <= 1 ? "bg-accent" : s === 2 ? "bg-amber-400" : "bg-ok") : "bg-foreground/10")} />
        ))}
      </div>
      <span className="w-16 text-right text-[11px] text-muted">{password ? label : ""}</span>
    </div>
  );
}

export function PrimaryButton({ loading, children, className, arrow = true, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean; arrow?: boolean }) {
  return (
    <button
      type="submit"
      disabled={loading || props.disabled}
      className={cn(
        "group inline-flex h-14 w-full items-center justify-between rounded-full bg-foreground pl-6 pr-2 text-[15px] font-medium text-white transition-opacity disabled:opacity-60",
        className,
      )}
      {...props}
    >
      <span>{children}</span>
      <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-foreground transition-transform group-hover:translate-x-0.5 group-disabled:translate-x-0">
        {loading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden /> : arrow ? <ArrowRight className="h-4 w-4" aria-hidden /> : null}
      </span>
    </button>
  );
}

export function FormError({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="rounded-2xl border border-danger/30 bg-red-50 px-4 py-3 text-sm text-danger">
      {children}
    </p>
  );
}
