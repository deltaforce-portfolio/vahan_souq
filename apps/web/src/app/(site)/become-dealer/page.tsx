import type { Metadata } from "next";
import { openGraph } from "@/lib/config/site";
import { DealerSignup } from "@/components/auth/dealer-signup";
import { PassPage } from "@/components/auth/pass";
import { launchMetadata, untilLaunch } from "@/components/coming-soon/coming-soon";

export const metadata: Metadata = launchMetadata("dealer", {
  title: "Sell Used Cars Online – Dealer Sign-up",
  description: "List your used car stock on Vahan Souq. Bulk-listing plans, IQ Certification for your cars, and one lead manager for enquiries, test drives and loan interest.",
  alternates: { canonical: "/become-dealer" },
  openGraph: openGraph("/become-dealer"),
});

export default untilLaunch("dealer", BecomeDealerPage);

function BecomeDealerPage() {
  return (
    <PassPage strip={["Dealer registration", "Bulk listings · IQ Certification · Lead manager", "KYC verified"]}>
      <DealerSignup />
    </PassPage>
  );
}
