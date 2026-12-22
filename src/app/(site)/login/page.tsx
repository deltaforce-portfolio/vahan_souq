import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";
import { PassPage } from "@/components/auth/pass";

export const metadata: Metadata = { title: "Log in", robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <PassPage strip={["Access", "Customer · Dealer · Engineer · Admin", "OTP · two-step sign-in"]}>
      <Suspense fallback={<div className="min-h-[36rem] rounded-[2.25rem] bg-surface" />}>
        <LoginForm />
      </Suspense>
    </PassPage>
  );
}
