"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarClock, CheckCircle2, MessageCircle, Phone } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import "@/lib/schemas/zod-setup";
import { api, ApiError } from "@/lib/api/api";
import { useAuth } from "@/lib/store/auth-store";
import { formatPriceShort } from "@/lib/utils/format";
import { Alert, Button, Card, FieldError, Input, Label } from "../common/ui";

type Source = "WEBSITE_FORM" | "CALL_BUTTON" | "WHATSAPP_BUTTON" | "TEST_DRIVE_FORM";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name"),
  phone: z.string().regex(/^(\+91)?[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
  message: z.string().max(2000).optional(),
  preferredAt: z.string().optional(),
});
type Form = z.infer<typeof schema>;

/** One key per submit attempt so a network retry of the same request is not recorded twice. */
function newIdempotencyKey() {
  return crypto.randomUUID();
}

function openDialer(phone: string) {
  window.location.assign(`tel:${phone}`);
}

interface LeadResponse { leadId: string; duplicate: boolean; dealerContact: { phone: string | null; whatsapp: string | null } }

/**
 * Enquiry / Call / WhatsApp / Test drive. Every path creates a lead first (spec: leads go to the dealer
 * with an admin copy), then opens the dialer or WhatsApp.
 */
export function EnquiryPanel({ vehicleId, title, price }: { vehicleId: string; title: string; price: number | null }) {
  const user = useAuth((s) => s.user);
  const [mode, setMode] = useState<Source>("WEBSITE_FORM");
  const [done, setDone] = useState<Source | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState } = useForm<Form>({
    resolver: zodResolver(schema),
    values: { name: user?.name && user.name !== "Customer" ? user.name : "", phone: user?.phone?.replace(/^\+91/, "") ?? "", message: `Hi, I'm interested in the ${title}. Is it still available?` },
    resetOptions: { keepDirtyValues: true },
  });

  const [pending, setPending] = useState<Source | null>(null);

  async function onSubmit(values: Form, source: Source) {
    setError(null);
    if (source === "TEST_DRIVE_FORM" && !values.preferredAt) {
      setError("Pick a preferred date and time for the test drive");
      return;
    }
    setPending(source);
    try {
      const res = await api<LeadResponse>("/public/leads", {
        method: "POST",
        json: {
          vehicleId,
          name: values.name,
          phone: values.phone,
          message: values.message || undefined,
          source,
          preferredAt: source === "TEST_DRIVE_FORM" && values.preferredAt ? new Date(values.preferredAt).toISOString() : undefined,
        },
        headers: { "Idempotency-Key": newIdempotencyKey() },
      });
      setDone(source);
      const digits = (n: string | null) => (n ?? "").replace(/\D/g, "");
      if (source === "CALL_BUTTON" && res.dealerContact.phone) openDialer(res.dealerContact.phone);
      if (source === "WHATSAPP_BUTTON" && res.dealerContact.whatsapp) {
        window.open(`https://wa.me/${digits(res.dealerContact.whatsapp)}?text=${encodeURIComponent(values.message || `Hi, I'm interested in the ${title}`)}`, "_blank", "noopener");
      }
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Something went wrong. Please try again.");
    } finally {
      setPending(null);
    }
  }

  const tabs: { id: Source; label: string; icon: typeof Phone }[] = [
    { id: "WEBSITE_FORM", label: "Enquire", icon: MessageCircle },
    { id: "TEST_DRIVE_FORM", label: "Test drive", icon: CalendarClock },
  ];

  return (
    <Card className="p-5">
      <p className="text-sm text-muted">Price</p>
      <p className="text-3xl font-bold text-brand">{formatPriceShort(price)}</p>

      {done ? (
        <div className="mt-5 rounded-lg bg-green-50 p-4 text-sm text-success" role="status">
          <CheckCircle2 className="mb-1 h-5 w-5" aria-hidden />
          {done === "TEST_DRIVE_FORM" ? "Test drive requested. The dealer will confirm the slot with you." : "Thanks! The dealer has your details and will contact you shortly."}
          <button className="mt-2 block font-semibold underline" onClick={() => setDone(null)}>Send another message</button>
        </div>
      ) : (
        <form onSubmit={handleSubmit((v) => onSubmit(v, mode))} className="mt-5 space-y-3" noValidate>
          <div className="flex gap-1 rounded-lg bg-slate-100 p-1" role="tablist">
            {tabs.map((t) => (
              <button key={t.id} type="button" role="tab" aria-selected={mode === t.id} onClick={() => setMode(t.id)} className={`flex flex-1 items-center justify-center gap-1 rounded-md py-1.5 text-sm font-medium ${mode === t.id ? "bg-white shadow-sm" : "text-muted"}`}>
                <t.icon className="h-4 w-4" aria-hidden /> {t.label}
              </button>
            ))}
          </div>
          <div>
            <Label htmlFor="name">Your name</Label>
            <Input id="name" autoComplete="name" {...register("name")} />
            <FieldError message={formState.errors.name?.message} />
          </div>
          <div>
            <Label htmlFor="phone">Mobile number</Label>
            <Input id="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="98765 43210" {...register("phone", { setValueAs: (v: string) => v.replace(/\s/g, "") })} />
            <FieldError message={formState.errors.phone?.message} />
          </div>
          {mode === "TEST_DRIVE_FORM" ? (
            <div>
              <Label htmlFor="preferredAt">Preferred date & time</Label>
              <Input id="preferredAt" type="datetime-local" {...register("preferredAt")} />
            </div>
          ) : (
            <div>
              <Label htmlFor="message">Message</Label>
              <textarea id="message" rows={3} className="w-full rounded-lg border border-border px-3 py-2 text-sm focus:border-brand focus:outline-none" {...register("message")} />
            </div>
          )}
          {error && <Alert>{error}</Alert>}
          <Button type="submit" className="w-full" size="lg" loading={pending === mode}>
            {mode === "TEST_DRIVE_FORM" ? "Request test drive" : "Send enquiry"}
          </Button>
          <div className="grid grid-cols-2 gap-2">
            <Button type="button" variant="secondary" loading={pending === "CALL_BUTTON"} onClick={handleSubmit((v) => onSubmit(v, "CALL_BUTTON"))}>
              <Phone className="h-4 w-4" aria-hidden /> Call dealer
            </Button>
            <Button type="button" variant="outline" className="border-green-600 text-green-700" loading={pending === "WHATSAPP_BUTTON"} onClick={handleSubmit((v) => onSubmit(v, "WHATSAPP_BUTTON"))}>
              <MessageCircle className="h-4 w-4" aria-hidden /> WhatsApp
            </Button>
          </div>
          <p className="text-xs text-muted">We share your number only with this dealer.</p>
        </form>
      )}
    </Card>
  );
}
