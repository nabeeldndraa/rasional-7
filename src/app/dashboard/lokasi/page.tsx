import type { Metadata } from "next";
import { DashboardPageHeading } from "@/components/dashboard/page-heading";
import { HouseholdLocationForm } from "@/features/household/location-form";

export const metadata: Metadata = {
  title: "Lokasi Rumah Tangga — RASIONAL 7.0",
};

export default function HouseholdLocationPage() {
  return (
    <div className="mx-auto w-full max-w-[1100px]">
      <DashboardPageHeading
        eyebrow="Konteks wilayah"
        title="Lokasi Rumah Tangga"
        description="Pilih provinsi dan kabupaten/kota untuk konteks penyesuaian harga dan rekomendasi."
      />
      <div className="mt-8">
        <HouseholdLocationForm />
      </div>
    </div>
  );
}
