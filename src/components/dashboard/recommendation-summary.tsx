
import {
  Wallet,
  UsersRound,
  Activity,
  Sparkles,
} from "lucide-react";
import type { RecommendationResult } from "@/types/recommendation";

const currencyFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const periodLabels = {
  harian: "per hari",
  mingguan: "per minggu",
  bulanan: "per bulan",
} as const;

export function RecommendationSummary({
  result,
}: {
  result: RecommendationResult;
}) {
  const input = result.normalizedInput;

  const budget = input?.originalBudget ?? 0;
  const period = input?.period ?? "harian";
  const householdSize = input?.householdSize ?? 0;

  const ageGroups = input?.memberAgeGroups ?? [];

  const adultCount = ageGroups.filter(
    (age) => age === "dewasa",
  ).length;

  const childCount = ageGroups.filter(
    (age) => ["balita", "anak", "remaja"].includes(age),
  ).length;

  const elderlyCount = ageGroups.filter(
    (age) => age === "lansia",
  ).length;

  const familyComposition = [
    adultCount > 0 ? `${adultCount} Dewasa` : null,
    childCount > 0 ? `${childCount} Anak` : null,
    elderlyCount > 0 ? `${elderlyCount} Lansia` : null,
  ].filter(Boolean);

 const utilizationScore = result.foodSecurity?.utilization ?? 0;

  const recommendationCategories = new Set(
    result.recommendations.map(
      (recommendation) => recommendation.item.budgetCategory,
    ),
  ).size;

  const insight =
    result.recommendations.length === 0
      ? "Belum ada rekomendasi pangan yang dapat dianalisis."
      : result.remainingBudget <= 0
        ? "Kombinasi pangan telah menggunakan seluruh anggaran harian. Pertimbangkan alternatif yang lebih ekonomis."
        : recommendationCategories >= 4
          ? "Kombinasi pangan memiliki variasi kategori yang cukup beragam. Pertahankan keseimbangan pilihan bahan pangan."
          : "Pertimbangkan menambah variasi kategori pangan agar pilihan bahan lebih beragam.";

  const items = [
    {
      label: "Anggaran Anda",
      value: currencyFormatter.format(budget),
      description: periodLabels[period],
      detail: `Estimasi sisa anggaran harian: ${currencyFormatter.format(
        result.remainingBudget,
      )}`,
      icon: Wallet,
      style: "default",
    },
    {
      label: "Keluarga",
      value: `${householdSize} Orang`,
      description:
        familyComposition.length > 0
          ? familyComposition.join(", ")
          : "Komposisi anggota keluarga",
      detail: "Menjadi dasar perhitungan kebutuhan pangan.",
      icon: UsersRound,
      style: "default",
    },
    {
      label: "Pemanfaatan Pangan",
      value: `${utilizationScore.toFixed(0)}%`,
      description: "Indikator simulasi RASIONAL",
      detail: "Dihitung dari variasi kategori dan komposisi protein.",
      icon: Activity,
      style: "default",
    },
    {
      label: "Insight RASIONAL",
      value: "Analisis Rekomendasi",
      description: insight,
      detail: "Saran berdasarkan hasil perhitungan rekomendasi.",
      icon: Sparkles,
      style: "highlight",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => {
        const Icon = item.icon;
        const isHighlight = item.style === "highlight";

        return (
          <article
            key={item.label}
            className={`flex min-h-[190px] flex-col rounded-3xl border p-5 ${
              isHighlight
                ? "border-emerald-900 bg-emerald-900 text-white"
                : "border-line/80 bg-card text-ink"
            }`}
          >
            <span
              className={`grid size-10 place-items-center rounded-xl ${
                isHighlight
                  ? "bg-white/10 text-emerald-100"
                  : "bg-brand-soft text-brand"
              }`}
            >
              <Icon aria-hidden="true" className="size-5" />
            </span>

            <p
              className={`mt-4 text-sm ${
                isHighlight ? "text-emerald-100" : "text-muted-foreground"
              }`}
            >
              {item.label}
            </p>

            <p className="mt-2 text-xl font-semibold tracking-tight">
              {item.value}
            </p>

            <p
              className={`mt-1 text-xs leading-relaxed ${
                isHighlight ? "text-emerald-100" : "text-muted-foreground"
              }`}
            >
              {item.description}
            </p>

            {item.detail && (
              <p
                className={`mt-auto pt-4 text-xs leading-relaxed ${
                  isHighlight ? "text-emerald-200" : "text-muted-foreground"
                }`}
              >
                {item.detail}
              </p>
            )}
          </article>
        );
      })}
    </div>
  );
}
