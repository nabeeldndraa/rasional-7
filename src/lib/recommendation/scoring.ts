
import type {
  FoodItem,
  NormalizedHouseholdInput,
  RecommendationScoreComponents,
} from "../../types/recommendation.ts";

export const SCORING_WEIGHTS = {
  affordability: 0.3,
  preference: 0.2,
  householdNeed: 0.2,
  diversity: 0.2,
  budgetEfficiency: 0.1,
} as const;

export function validateScoringWeights(): boolean {
  const total = Object.values(SCORING_WEIGHTS).reduce(
    (sum, weight) => sum + weight,
    0,
  );
// 
  return Math.abs(total - 1) < 0.000001;
}

function clamp(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, value));
}

function normalizeText(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9\s]/g, " ").trim();
}

function matchesMainStaple(
  item: FoodItem,
  input: NormalizedHouseholdInput,
): boolean {
  if (input.mainStaple === "lainnya") return false;

  const searchable = normalizeText(
    [
      item.id,
      item.name,
      item.groupLabel,
      ...item.tags,
    ].join(" "),
  );

  return searchable.includes(
    normalizeText(input.mainStaple),
  );
}

function preferenceScore(
  item: FoodItem,
  input: NormalizedHouseholdInput,
): number {
  const preferences = normalizeText(input.preferences);

  if (!preferences) return 50;

  const searchable = normalizeText(
    [item.name, item.groupLabel, item.category, ...item.tags].join(" "),
  );

  const terms = preferences
    .split(/\s+/)
    .filter((term) => term.length >= 4);

  const matches = terms.filter((term) =>
    searchable.includes(term),
  ).length;

  if (matches > 0) {
    return clamp(
      70 + (matches / Math.max(1, terms.length)) * 30,
    );
  }

  return 55;
}

function householdNeedScore(
  item: FoodItem,
  input: NormalizedHouseholdInput,
): number {
  let score = 55;

  const hasYoung = input.memberAgeGroups.some(
    (age) => age === "balita" || age === "anak",
  );

  const hasElderly = input.memberAgeGroups.includes("lansia");
  const hasHighActivity = input.activityLevels.includes("tinggi");

  if (
    hasYoung &&
    (
      item.category === "protein-nabati" ||
      item.category === "sayuran" ||
      item.category === "buah-buahan"
    )
  ) {
    score += 15;
  }

  if (
    hasElderly &&
    (
      item.category === "protein-nabati" ||
      item.category === "sayuran" ||
      item.category === "buah-buahan"
    )
  ) {
    score += 10;
  }

  if (
    hasHighActivity &&
    (
      item.category === "makanan-pokok" ||
      item.category === "protein-hewani" ||
      item.category === "protein-nabati"
    )
  ) {
    score += 10;
  }

  if (matchesMainStaple(item, input)) {
    score += 10;
  }

  if (item.budgetCategory === input.priorityCategory) {
    score += 5;
  }

  return clamp(score);
}

function diversityScore(item: FoodItem): number {
  const categoryScores: Record<FoodItem["category"], number> = {
    "makanan-pokok": 82,
    "protein-hewani": 88,
    "protein-nabati": 92,
    sayuran: 95,
    "buah-buahan": 90,
    "bahan-tambahan": 72,
  };

  return categoryScores[item.category];
}

export function calculateScoreComponents(
  item: FoodItem,
  input: NormalizedHouseholdInput,
): RecommendationScoreComponents {
  // Estimasi jumlah pembelian untuk seluruh anggota rumah tangga.
  const quantity = Math.max(
    1,
    Math.ceil(item.quantityPerMember * input.householdSize),
  );

  const estimatedHouseholdCost =
    item.estimatedPricePerUnit * quantity;

  // Bandingkan biaya kebutuhan rumah tangga dengan anggaran
  // harian seluruh rumah tangga, bukan anggaran per orang.
  const affordability =
    input.dailyBudget > 0
      ? 100 -
        clamp(
          (estimatedHouseholdCost / input.dailyBudget) * 100,
        )
      : 0;

  // Efisiensi berdasarkan harga satuan terhadap anggaran harian.
  const budgetEfficiency =
    input.dailyBudget > 0
      ? 100 -
        clamp(
          (item.estimatedPricePerUnit / input.dailyBudget) * 100,
        )
      : 0;

  return {
    affordability: clamp(affordability),
    preference: preferenceScore(item, input),
    householdNeed: householdNeedScore(item, input),
    diversity: diversityScore(item),
    budgetEfficiency: clamp(budgetEfficiency),
  };
}

export function calculateFinalScore(
  components: RecommendationScoreComponents,
): number {
  if (!validateScoringWeights()) return 0;

  const final =
    components.affordability * SCORING_WEIGHTS.affordability +
    components.preference * SCORING_WEIGHTS.preference +
    components.householdNeed * SCORING_WEIGHTS.householdNeed +
    components.diversity * SCORING_WEIGHTS.diversity +
    components.budgetEfficiency * SCORING_WEIGHTS.budgetEfficiency;

  return clamp(final);
}
