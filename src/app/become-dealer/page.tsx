import type { Metadata } from "next";
import { DealerSignup } from "@/components/auth/dealer-signup";
import { AuthShell, Showcase } from "@/components/auth/auth-shell";
import { asset } from "@/lib/asset";

export const metadata: Metadata = { title: "Become a dealer" };

export default function BecomeDealerPage() {
  return (
    <AuthShell
      showcase={
        <Showcase
          eyebrow="For dealers"
          title={<>Sell to buyers who’ve <span className="text-white/45">already seen</span> the inspection.</>}
          body="List your stock, get enquiries straight to your phone and WhatsApp, and let an inspection badge do the convincing."
          car={asset("/cars/cutout/seltos.webp")}
          points={["Leads to phone & WhatsApp", "Inspection badge on your cars", "Simple stock & lead dashboard"]}
        />
      }
    >
      <DealerSignup />
    </AuthShell>
  );
}
