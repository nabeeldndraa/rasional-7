import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginExperience } from "@/features/auth/login-experience";
import { getDemoSession } from "@/features/auth/session";

export const metadata: Metadata = {
  title: "Login Demo — RASIONAL 7.0",
  description:
    "Masuk ke dashboard prototype RASIONAL 7.0 menggunakan akun demo.",
};

async function LoginRoute() {
  const session = await getDemoSession();

  if (session) {
    redirect("/dashboard");
  }

  return <LoginExperience />;
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-screen place-items-center bg-background text-sm text-muted-foreground">
          Memuat halaman login...
        </div>
      }
    >
      <LoginRoute />
    </Suspense>
  );
}