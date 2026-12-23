import { BadgeCheck, BellRing, CalendarCheck, CarFront, ClipboardCheck, Heart, Inbox, LayoutDashboard, MessageSquare, PhoneCall, Store, UserRound, Users, Warehouse, type LucideIcon } from "lucide-react";
import type { Role } from "@/lib/types";
import { ALL_SERVICES_LIVE } from "@/lib/config/launch";

export const ADMINS: Role[] = ["SUPER_ADMIN", "ADMIN"];
export const ALL_ROLES: Role[] = ["SUPER_ADMIN", "ADMIN", "DEALER", "ENGINEER", "CUSTOMER"];

/** What the dashboard API's counts are keyed by; the sidebar shows them as badges. */
export type CountKey = "pendingCars" | "pendingDealers" | "newRequests" | "newLeads";

export interface NavItem {
  href: string;
  icon: LucideIcon;
  /** Who sees the item and may open the page. */
  roles: Role[];
  /** The label, per role where the same page does different jobs (e.g. Leads: all leads for admins, the inbox for a dealer). */
  label: string | Partial<Record<Role, string>>;
  count?: CountKey;
  group: "main" | "account";
  /** Only useful with cars to buy, so it joins the menu when buying opens. */
  needsMarketplace?: boolean;
}

/**
 * The dashboard's sections. A page shared by several roles shows each role only what it may do there.
 * Pages check access against this list too (see DashboardPage), so hiding a menu item is never the only guard.
 */
export const NAV: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, roles: ALL_ROLES, group: "main" },
  { href: "/dashboard/listings", label: { SUPER_ADMIN: "Car listings", ADMIN: "Car listings", DEALER: "My cars" }, icon: CarFront, roles: [...ADMINS, "DEALER"], count: "pendingCars", group: "main" },
  { href: "/dashboard/dealers", label: "Dealers", icon: Store, roles: ADMINS, count: "pendingDealers", group: "main" },
  { href: "/dashboard/leads", label: { SUPER_ADMIN: "Leads", ADMIN: "Leads", DEALER: "Lead inbox" }, icon: Inbox, roles: [...ADMINS, "DEALER"], count: "newLeads", group: "main" },
  { href: "/dashboard/inspections", label: { SUPER_ADMIN: "Inspections", ADMIN: "Inspections", ENGINEER: "My jobs" }, icon: ClipboardCheck, roles: [...ADMINS, "ENGINEER"], group: "main" },
  { href: "/dashboard/bookings", label: { SUPER_ADMIN: "PDI bookings", ADMIN: "PDI bookings", CUSTOMER: "My inspections" }, icon: CalendarCheck, roles: [...ADMINS, "CUSTOMER"], group: "main" },
  { href: "/dashboard/requests", label: "Call-back requests", icon: PhoneCall, roles: [...ADMINS, "CUSTOMER"], count: "newRequests", group: "main" },
  { href: "/dashboard/users", label: "Users", icon: Users, roles: ADMINS, group: "main" },
  { href: "/dashboard/enquiries", label: "My enquiries", icon: MessageSquare, roles: ["CUSTOMER"], group: "main", needsMarketplace: true },
  { href: "/dashboard/saved", label: "Saved cars", icon: Heart, roles: ["CUSTOMER"], group: "main", needsMarketplace: true },
  { href: "/dashboard/searches", label: "Saved searches", icon: BellRing, roles: ["CUSTOMER"], group: "main", needsMarketplace: true },
  { href: "/dashboard/garage", label: "My garage", icon: Warehouse, roles: ["CUSTOMER"], group: "main" },
  { href: "/dashboard/plan", label: "Plan & KYC", icon: BadgeCheck, roles: ["DEALER"], group: "account" },
  { href: "/dashboard/account", label: "My account", icon: UserRound, roles: ALL_ROLES, group: "account" },
];

export const navFor = (role: Role) => NAV.filter((n) => n.roles.includes(role) && (ALL_SERVICES_LIVE || !n.needsMarketplace));
export const labelFor = (item: NavItem, role: Role) => (typeof item.label === "string" ? item.label : (item.label[role] ?? Object.values(item.label)[0]!));
export const findNav = (href: string) => NAV.find((n) => n.href === href);

export const roleLabel = (role: Role) =>
  ({ SUPER_ADMIN: "Super admin", ADMIN: "Admin", DEALER: "Dealer", ENGINEER: "Inspection engineer", CUSTOMER: "Customer" })[role];
