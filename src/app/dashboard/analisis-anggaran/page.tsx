import type { Metadata } from "next";
import { BudgetAnalyticsExperience } from "@/features/planning/budget-analytics-experience";

export const metadata: Metadata = {
  title: "Analisis Anggaran — RASIONAL 7.0",
};

export default function BudgetAnalyticsPage() {
  return <BudgetAnalyticsExperience />;
}
