import type { Metadata } from "next";
import { DashboardOverview } from "@/features/dashboard/dashboard-overview";

export const metadata: Metadata = {
  title: "Dashboard — RASIONAL 7.0",
};

export default function DashboardPage() {
  return <DashboardOverview user={{ name: "Keluarga Sejahtera", email: "demo@rasional.id" }} />;
}
