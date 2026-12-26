import type {
  BudgetAllocation,
  DashboardSummary,
  RecommendationPreviewItem,
} from "@/types/dashboard";

export const dashboardSummaries: DashboardSummary[] = [
  {
    label: "Total Anggaran",
    value: "Rp 2.500.000",
    helper: "Simulasi alokasi bulanan",
    icon: "budget",
  },
  {
    label: "Anggota Keluarga",
    value: "4 orang",
    helper: "Profil rumah tangga demo",
    icon: "family",
  },
  {
    label: "Lokasi Rumah Tangga",
    value: "Bandung",
    helper: "Konteks wilayah simulasi",
    icon: "location",
  },
  {
    label: "Status Rekomendasi",
    value: "Siap ditinjau",
    helper: "Data simulasi tampilan",
    icon: "status",
  },
];

export const budgetAllocation: BudgetAllocation[] = [
  { name: "Karbohidrat", value: 32, color: "#2f6b4f" },
  { name: "Protein", value: 28, color: "#e3a72f" },
  { name: "Sayur & buah", value: 24, color: "#78a96b" },
  { name: "Lainnya", value: 16, color: "#d8c4a1" },
];

export const recommendationPreview: RecommendationPreviewItem[] = [
  {
    name: "Beras",
    category: "Sumber karbohidrat",
    price: "Rp 14.000 / kg",
    description:
      "Pilihan utama untuk kebutuhan pokok dengan estimasi harga simulasi.",
    label: "Prioritas",
  },
  {
    name: "Telur",
    category: "Sumber protein",
    price: "Rp 28.000 / kg",
    description:
      "Alternatif protein yang dapat ditinjau berdasarkan kebutuhan keluarga.",
    label: "Alternatif",
  },
  {
    name: "Sayur hijau",
    category: "Sayur & buah",
    price: "Rp 12.000 / ikat",
    description:
      "Pilihan variasi untuk melengkapi rencana konsumsi pangan.",
    label: "Variasi",
  },
];
