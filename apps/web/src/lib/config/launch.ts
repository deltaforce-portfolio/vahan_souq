import type { ServiceId } from "@/lib/schemas/service-request";

/**
 * Only inspections are open at launch. Buying, selling, loans and insurance come after: until then their pages say "Coming
 * soon" and the rest of the site stops sending visitors to them. Nothing was removed: a build with
 * NEXT_PUBLIC_ALL_SERVICES_LIVE=1 opens it all.
 */
export const ALL_SERVICES_LIVE = process.env.NEXT_PUBLIC_ALL_SERVICES_LIVE === "1";

/** The services visitors can ask for a call back about at launch. */
const AT_LAUNCH: readonly ServiceId[] = ["PDI_NEW", "PDI_USED"];

export const isServiceOpen = (id: ServiceId) => ALL_SERVICES_LIVE || AT_LAUNCH.includes(id);
