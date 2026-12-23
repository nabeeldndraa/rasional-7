import type { Metadata } from "next";
import { DashboardPageHeading } from "@/components/dashboard/page-heading";
import { HouseholdProfileForm } from "@/features/household/profile-form";

export const metadata: Metadata = {
  title: "Profil Rumah Tangga — RASIONAL 7.0",
};

export default function HouseholdProfilePage() {
  return (
    <div className="mx-auto w-full max-w-[1100px]">
      <DashboardPageHeading
        eyebrow="Data rumah tangga"
        title="Profil Rumah Tangga"
        description="Isi informasi keluarga dan preferensi konsumsi sebagai dasar pengelolaan anggaran dan rekomendasi pangan."
      />
      <div className="mt-8">
        <HouseholdProfileForm />
      </div>
    </div>
  );
}
