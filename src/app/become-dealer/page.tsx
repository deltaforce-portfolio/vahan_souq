import type { Metadata } from "next";
import { DealerSignup } from "@/components/auth/dealer-signup";
import { PassPage } from "@/components/auth/pass";

export const metadata: Metadata = {
  title: "Sell Used Cars Online – Dealer Sign-up",
  description: "List your used car stock on Vahan Souq. Bulk-listing plans, IQ Certification for your cars, and one lead manager for enquiries, test drives and loan interest.",
  alternates: { canonical: "/become-dealer" },
  openGraph: { url: "/become-dealer" },
};

export default function BecomeDealerPage() {
  return (
    <PassPage strip={["Form VS / Dealer registration", "Bulk listings · IQ Certification · Lead manager", "KYC verified"]}>
      <DealerSignup />
    </PassPage>
  );
}
