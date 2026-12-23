"use client";
/**
 * Staff onboarding and access (docs: vahan-souq-auth, section 5): an admin invites a team member (POST /staff),
 * which creates an inactive account and emails an activation link; the person sets a password and verifies
 * their mobile from that link. Admins can disable and re-enable staff (PATCH /staff/{id}); disabling signs them out.
 */
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { authApi } from "@/lib/api/auth";
import { INVITABLE_ROLES, staffInviteSchema } from "@/lib/schemas/auth";
import type { Role } from "@/lib/types";
import { Alert, Badge, Button, buttonClass, Dropdown, Input, Label } from "../../common/ui";
import { describeError } from "../../auth/flow-kit";
import { roleLabel } from "../nav";
import { Panel } from "../common";

export type AccountStatus = "INVITED" | "ACTIVE" | "DISABLED";

export function StatusBadge({ status }: { status: AccountStatus }) {
  const tone = status === "ACTIVE" ? "success" : status === "INVITED" ? "warning" : "danger";
  return <Badge tone={tone}>{status === "INVITED" ? "Invited" : status === "ACTIVE" ? "Active" : "Disabled"}</Badge>;
}

const EMPTY = { name: "", email: "", phone: "", role: "ENGINEER" as (typeof INVITABLE_ROLES)[number] };

export function InviteStaff() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [v, setV] = useState(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<{ name: string; email: string; link?: string } | null>(null);
  const invite = useMutation({
    mutationFn: () => authApi.inviteStaff(v),
    onSuccess: (res) => {
      setSent({ name: v.name, email: v.email, link: res.demo_activation_link });
      setV(EMPTY);
      setOpen(false);
      qc.invalidateQueries({ queryKey: ["admin", "users"] });
    },
    onError: (e) => setError(describeError(e)),
  });

  function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const parsed = staffInviteSchema.safeParse(v);
    if (!parsed.success) return setError(parsed.error.issues[0].message);
    invite.mutate();
  }
  const field = (k: "name" | "email" | "phone") => ({ id: `invite-${k}`, value: v[k], onChange: (e: React.ChangeEvent<HTMLInputElement>) => setV({ ...v, [k]: k === "phone" ? e.target.value.replace(/\D/g, "").slice(0, 10) : e.target.value }) });

  return (
    <Panel title="Team access" action={!open && <Button size="sm" onClick={() => { setOpen(true); setSent(null); }}>Invite a team member</Button>}>
      <div className="space-y-4 px-4 py-4">
        <p className="text-sm text-muted">
          Admins and inspection engineers join by invitation. They get an email link to set a password and verify their mobile, then sign in with email, password and an SMS code. Dealers apply through the dealer sign-up page.
        </p>
        {sent && (
          <Alert tone="success">
            Invitation sent to {sent.name} ({sent.email}). The link works for 24 hours.
            {sent.link && (
              <>
                {" "}This demo doesn&apos;t send email:{" "}
                <Link href={sent.link} className="font-semibold underline underline-offset-2">open the activation link</Link>.
              </>
            )}
          </Alert>
        )}
        {open && (
          <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" noValidate>
            <div><Label htmlFor="invite-name">Name</Label><Input autoComplete="off" {...field("name")} /></div>
            <div><Label htmlFor="invite-email">Work email</Label><Input type="email" autoComplete="off" {...field("email")} /></div>
            <div><Label htmlFor="invite-phone">Mobile (10 digits)</Label><Input type="tel" inputMode="tel" autoComplete="off" {...field("phone")} /></div>
            <div>
              <Dropdown label="Role" value={v.role} onChange={(r) => setV({ ...v, role: r as typeof v.role })} options={INVITABLE_ROLES.map((r) => ({ value: r, label: roleLabel(r as Role) }))} />
            </div>
            {error && <div className="sm:col-span-2 lg:col-span-4"><Alert>{error}</Alert></div>}
            <div className="flex gap-2 sm:col-span-2 lg:col-span-4">
              <Button type="submit" size="sm" loading={invite.isPending}>Send invitation</Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => { setOpen(false); setError(null); }}>Cancel</Button>
            </div>
          </form>
        )}
      </div>
    </Panel>
  );
}

/** Per-row access control in the users table. */
export function StaffAccess({ id, name, status, activationLink }: { id: string; name: string; status: AccountStatus; activationLink: string | null }) {
  const qc = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const set = useMutation({
    mutationFn: (next: "ACTIVE" | "DISABLED") => authApi.setStaffStatus(id, next),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "users"] }),
    onError: (e) => setError(describeError(e)),
  });
  if (status === "INVITED") {
    return activationLink ? <Link href={activationLink} className={buttonClass("ghost", "sm")} title="Demo: stands in for the invitation email">Activation link</Link> : <span className="text-xs text-muted">Link expired</span>;
  }
  return (
    <div className="flex flex-col items-end gap-1">
      <Button
        size="sm"
        variant={status === "ACTIVE" ? "ghost" : "outline"}
        loading={set.isPending}
        onClick={() => {
          setError(null);
          if (status === "ACTIVE" && !window.confirm(`Disable ${name}? They are signed out everywhere and can't log in until re-enabled.`)) return;
          set.mutate(status === "ACTIVE" ? "DISABLED" : "ACTIVE");
        }}
      >
        {status === "ACTIVE" ? "Disable" : "Enable"}
      </Button>
      {error && <span className="max-w-48 text-right text-xs text-danger">{error}</span>}
    </div>
  );
}
