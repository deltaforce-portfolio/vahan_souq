"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarClock, CheckCircle2, MessageCircle, Phone, Send } from "lucide-react";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import "@/lib/schemas/zod-setup";
import { api, ApiError } from "@/lib/api/api";
import { useAuth } from "@/lib/store/auth-store";
import { Pill } from "../common/inspect/kit";
import { TestDriveSlots } from "./test-drive-slots";

export type Source = "WEBSITE_FORM" | "CALL_BUTTON" | "WHATSAPP_BUTTON" | "TEST_DRIVE_FORM";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name"),
  phone: z.string().regex(/^(\+91)?[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
  preferredAt: z.string().optional(),
});
type Form = z.infer<typeof schema>;

interface LeadResponse { leadId: string; duplicate: boolean; dealerContact: { phone: string | null; whatsapp: string | null } }

const CHANNELS: { id: Source; label: string; icon: typeof Phone }[] = [
  { id: "WEBSITE_FORM", label: "Message", icon: MessageCircle },
  { id: "TEST_DRIVE_FORM", label: "Test drive", icon: CalendarClock },
  { id: "CALL_BUTTON", label: "Call", icon: Phone },
  { id: "WHATSAPP_BUTTON", label: "WhatsApp", icon: MessageCircle },
];

const field = "h-10 w-full rounded-full border border-foreground/10 bg-white px-4 text-sm outline-none placeholder:text-muted focus:border-foreground";

/**
 * "Ask the dealer" composer. Every channel creates a lead first (it goes to the dealer with an admin copy),
 * then Call and WhatsApp open the dialer or chat. Mode and message are owned by the parent so other
 * buttons on the page (Test drive, quick questions) can fill it in.
 */
export function EnquiryComposer({
  vehicleId,
  title,
  mode,
  onMode,
  message,
  onMessage,
  suggestions,
}: {
  vehicleId: string;
  title: string;
  mode: Source;
  onMode: (m: Source) => void;
  message: string;
  onMessage: (m: string) => void;
  suggestions: string[];
}) {
  const user = useAuth((s) => s.user);
  const [done, setDone] = useState<Source | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const { register, handleSubmit, formState, setValue, control } = useForm<Form>({
    resolver: zodResolver(schema),
    values: { name: user?.name && user.name !== "Customer" ? user.name : "", phone: user?.phone?.replace(/^\+91/, "") ?? "" },
    resetOptions: { keepDirtyValues: true },
  });
  const preferredAt = useWatch({ control, name: "preferredAt" });

  async function onSubmit(values: Form) {
    setError(null);
    if (mode === "TEST_DRIVE_FORM" && !values.preferredAt) {
      setError("Pick a day and a time for the test drive");
      return;
    }
    setPending(true);
    try {
      const res = await api<LeadResponse>("/public/leads", {
        method: "POST",
        json: {
          vehicleId,
          name: values.name,
          phone: values.phone,
          message: message.trim() || undefined,
          source: mode,
          preferredAt: mode === "TEST_DRIVE_FORM" && values.preferredAt ? new Date(values.preferredAt).toISOString() : undefined,
        },
        headers: { "Idempotency-Key": crypto.randomUUID() },
      });
      setDone(mode);
      const digits = (n: string | null) => (n ?? "").replace(/\D/g, "");
      if (mode === "CALL_BUTTON" && res.dealerContact.phone) window.location.assign(`tel:${res.dealerContact.phone}`);
      if (mode === "WHATSAPP_BUTTON" && res.dealerContact.whatsapp) {
        window.open(`https://wa.me/${digits(res.dealerContact.whatsapp)}?text=${encodeURIComponent(message || `Hi, I'm interested in the ${title}`)}`, "_blank", "noopener");
      }
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Something went wrong. Please try again.");
    } finally {
      setPending(false);
    }
  }

  const sendLabel = { WEBSITE_FORM: "Send message", TEST_DRIVE_FORM: "Request test drive", CALL_BUTTON: "Call dealer", WHATSAPP_BUTTON: "Open WhatsApp" }[mode];

  return (
    <section id="enquire" aria-labelledby="enquire-h" className="scroll-mt-24 rounded-[2.2rem] bg-white/45 p-2.5">
      <h2 id="enquire-h" className="sr-only">Ask the dealer</h2>
      {done ? (
        <div className="flex items-start gap-3 rounded-[1.8rem] bg-white p-6" role="status">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ok"><CheckCircle2 className="h-5 w-5" aria-hidden /></span>
          <div>
            <p className="text-lg">{done === "TEST_DRIVE_FORM" ? "Test drive requested." : "Sent to the dealer."}</p>
            <p className="text-sm text-muted">{done === "TEST_DRIVE_FORM" ? "The dealer will confirm the slot with you." : "They have your number and will get back to you shortly."}</p>
            <button className="mt-2 text-sm font-semibold underline" onClick={() => setDone(null)}>Send another message</button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="rounded-[1.8rem] bg-white p-5">
            <label htmlFor="enq-msg" className="text-xs text-muted">Ask the dealer about this car</label>
            <textarea
              id="enq-msg"
              rows={2}
              value={message}
              onChange={(e) => onMessage(e.target.value)}
              className="mt-1 w-full resize-none bg-transparent text-lg leading-snug outline-none sm:text-xl"
            />
            <div className="no-scrollbar -mx-1 mt-2 flex gap-1.5 overflow-x-auto px-1">
              {suggestions.map((s) => (
                <button key={s} type="button" onClick={() => onMessage(s)} className="whitespace-nowrap rounded-full bg-background px-3 py-1 text-xs pointer-coarse:py-3 text-foreground/80 hover:bg-panel">
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-2 px-2 pt-3 sm:grid-cols-2">
            <div>
              <input aria-label="Your name" placeholder="Your name" autoComplete="name" className={field} {...register("name")} />
              {formState.errors.name && <p className="mt-1 px-4 text-xs text-danger">{formState.errors.name.message}</p>}
            </div>
            <div>
              <input aria-label="Mobile number" placeholder="Mobile number" type="tel" inputMode="tel" autoComplete="tel" className={field} {...register("phone", { setValueAs: (v: string) => v.replace(/\s/g, "") })} />
              {formState.errors.phone && <p className="mt-1 px-4 text-xs text-danger">{formState.errors.phone.message}</p>}
            </div>
            {mode === "TEST_DRIVE_FORM" && (
              <TestDriveSlots value={preferredAt} onChange={(v) => setValue("preferredAt", v, { shouldDirty: true })} />
            )}
          </div>

          <div className="flex items-center gap-2 p-2 pt-3">
            <div className="no-scrollbar flex flex-1 gap-1.5 overflow-x-auto" role="radiogroup" aria-label="How should the dealer reach you">
              {CHANNELS.map((c) => (
                <Pill key={c.id} role="radio" aria-checked={mode === c.id} active={mode === c.id} onClick={() => onMode(c.id)} className={mode === c.id ? "" : "border-transparent bg-white"}>
                  {c.label}
                </Pill>
              ))}
            </div>
            <button type="submit" disabled={pending} aria-label={sendLabel} title={sendLabel} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-foreground text-white transition-transform hover:scale-105 disabled:opacity-60">
              {pending ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" aria-hidden /> : <Send className="h-4 w-4" aria-hidden />}
            </button>
          </div>
          {error && <p className="px-4 pb-2 text-sm text-danger" role="alert">{error}</p>}
          <p className="px-4 pb-2 text-xs text-muted">We share your number only with this dealer.</p>
        </form>
      )}
    </section>
  );
}
