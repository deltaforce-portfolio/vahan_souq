import type { Metadata } from "next";
import { Suspense } from "react";
import { PassPage } from "@/components/auth/pass";
import { ResetPassword } from "@/components/auth/staff-access";

export const metadata: Metadata = { title: "Reset password", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <PassPage strip={["Password reset", "Dealers · Engineers · Operations", "Secure sign-in"]}>
      <Suspense fallback={<div className="min-h-[36rem] rounded-[2.25rem] bg-surface" />}>
        <ResetPassword />
      </Suspense>
    </PassPage>
  );
}
