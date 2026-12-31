
import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { getDemoSession } from "@/features/auth/session";

export async function DashboardProtected({
  children,
}: {
  children: ReactNode;
}) {
  await connection();

  const session = await getDemoSession();

  if (!session) {
    redirect("/login");
  }

  const dateLabel = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <DashboardShell user={session.user} dateLabel={dateLabel}>
      {children}
    </DashboardShell>
  );
}
