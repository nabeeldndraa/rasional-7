import type { Metadata } from "next";
import { RecommendationExperience } from "@/features/recommendation/recommendation-experience";

export const metadata: Metadata = {
  title: "Rekomendasi Pangan — RASIONAL 7.0",
  description:
    "Rekomendasi pangan adaptif berbasis profil, lokasi, preferensi, dan anggaran rumah tangga.",
};

export default function RecommendationPage() {
  return <RecommendationExperience />;
}
