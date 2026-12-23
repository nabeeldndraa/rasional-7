import type { Metadata } from "next";
import { DashboardPageHeading } from "@/components/dashboard/page-heading";
import { HouseholdBudgetForm } from "@/features/household/budget-form";

export const metadata: Metadata = {
  title: "Pengelolaan Anggaran — RASIONAL 7.0",
};

export default function HouseholdBudgetPage() {
  return (
    <div className="mx-auto w-full max-w-[1100px]">
      <DashboardPageHeading
        eyebrow="Pengaturan anggaran"
        title="Pengelolaan Anggaran"
        description="Atur total anggaran, periode, prioritas, dan pembagian alokasi konsumsi pangan."
      />
      <div className="mt-8">
        <HouseholdBudgetForm />
      </div>
    </div>
  );
}
