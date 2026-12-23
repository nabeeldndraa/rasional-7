import type {
  FoodSecurityIndicators,
  NormalizedHouseholdInput,
  RecommendationItem,
} from "../../types/recommendation.ts";

function clamp(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, value));
}

export function analyzeFoodSecurity(
  selected: RecommendationItem[],
  input: NormalizedHouseholdInput,
): FoodSecurityIndicators {
  const categoryCount = new Set(
    selected.map((entry) => entry.item.budgetCategory),
  ).size;
  const availability = clamp((categoryCount / 5) * 100);
  const totalCost = selected.reduce(
    (sum, item) => sum + item.estimatedCost,
    0,
  );
  const access =
    input.dailyBudget > 0
      ? clamp(
          100 -
            Math.abs(input.dailyBudget - totalCost) /
              input.dailyBudget *
              100,
        )
      : 0;
  const proteinAverage =
    selected.length > 0
      ? selected.reduce(
          (sum, item) =>
            sum + item.item.nutrition.proteinPer100g,
          0,
        ) / selected.length
      : 0;
  const utilization = clamp(
    categoryCount * 12 + proteinAverage * 2,
  );
  const stability = clamp(
    selected.length >= 4
      ? 90
      : selected.length >= 2
        ? 70
        : 35,
  );
  const overall =
    availability * 0.25 +
    access * 0.25 +
    utilization * 0.25 +
    stability * 0.25;

  return {
    availability,
    access,
    utilization,
    stability,
    overall: clamp(overall),
    explanation: [
      "Ketersediaan: keberagaman kategori yang berhasil masuk dalam kombinasi.",
      "Akses: keterjangkauan kombinasi terhadap anggaran harian.",
      "Pemanfaatan: variasi kategori dan komposisi gizi simulasi.",
      "Stabilitas: kemampuan mempertahankan kombinasi dalam periode anggaran.",
    ],
  };
}
