import type { Metadata } from "next";
import { Suspense } from "react";
import { PassPage } from "@/components/auth/pass";
import { ActivateAccount } from "@/components/auth/staff-access";

export const metadata: Metadata = { title: "Activate your account", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <PassPage strip={["Account activation", "Dealers · Engineers · Operations", "Secure sign-in"]}>
      <Suspense fallback={<div className="min-h-[36rem] rounded-[2.25rem] bg-surface" />}>
        <ActivateAccount />
      </Suspense>
    </PassPage>
  );
}
