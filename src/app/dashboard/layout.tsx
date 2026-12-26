import type { ReactNode } from "react";
import { Suspense } from "react";
import { DashboardProtected } from "@/features/dashboard/dashboard-protected";

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-screen place-items-center bg-background text-sm text-muted-foreground">
          Memuat dashboard...
        </div>
      }
    >
      <DashboardProtected>{children}</DashboardProtected>
    </Suspense>
  );
}
