import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";
import { AuthShell, Showcase } from "@/components/auth/auth-shell";
import { TESTIMONIALS } from "@/lib/mock/data";
import { asset } from "@/lib/asset";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  const q = TESTIMONIALS[0];
  return (
    <AuthShell
      showcase={
        <Showcase
          eyebrow="Vahan Souq account"
          title={<>Every car, <span className="text-white/45">inspected</span> before you meet it.</>}
          body="Save cars to your shortlist, compare them side by side, and pick up enquiries where you left off."
          car={asset("/cars/cutout/verna.webp")}
          points={["38-point inspections", "KYC-verified dealers", "No spam: your number goes only to the dealer you choose"]}
          quote={{ text: q.body, name: q.authorName, meta: q.authorCity ?? "Buyer" }}
        />
      }
    >
      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
