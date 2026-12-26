import { getRecentFoodFrequency } from "../recommendation-history.ts";
import type {
  BudgetCategory,
  NormalizedHouseholdInput,
  RecommendationAlternative,
  RecommendationHistory,
  RecommendationItem,
  RecommendationMode,
} from "../../types/recommendation.ts";

const categoryOrder: BudgetCategory[] = [
  "makanan-pokok",
  "protein-hewani",
  "protein-nabati",
  "sayur-buah",
  "bahan-tambahan",
];

function clamp(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, value));
}

function quantityForHousehold(
  item: RecommendationItem["item"],
  householdSize: number,
): number {
  const raw = item.quantityPerMember * householdSize;
  return Math.max(1, Math.ceil(raw));
}

function repetitionPenalty(
  item: RecommendationItem,
  history: RecommendationHistory,
): number {
  const frequency = getRecentFoodFrequency(
    history,
    item.item.id,
  );
  return clamp(frequency * 10);
}

function deterministicVariationBonus(itemId: string): number {
  let hash = 0;
  for (const character of itemId) {
    hash = (hash * 31 + character.charCodeAt(0)) % 997;
  }
  return hash % 7;
}

function candidateQuality(
  item: RecommendationItem,
  input: NormalizedHouseholdInput,
  mode: RecommendationMode,
  history: RecommendationHistory,
): number {
  const fullPenalty = repetitionPenalty(item, history);
  const penalty =
    mode === "variatif"
      ? fullPenalty
      : fullPenalty * 0.25;
  const affordabilityBonus =
    mode === "ekonomis"
      ? item.scoreComponents.affordability * 0.12
      : 0;
  const diversityBonus =
    mode === "variatif"
      ? item.scoreComponents.diversity * 0.12
      : 0;
  const historyBonus =
    mode === "variatif" ? (100 - penalty) * 0.08 : 0;
  const variationBonus =
    mode === "variatif"
      ? deterministicVariationBonus(item.item.id) * 2
      : 0;
  return (
    item.finalScore +
    affordabilityBonus +
    diversityBonus +
    historyBonus +
    variationBonus -
    penalty
  );
}

function buildCombination(
  selected: RecommendationItem[],
  input: NormalizedHouseholdInput,
): {
  items: RecommendationItem[];
  totalEstimatedCost: number;
  remainingBudget: number;
  budgetFitPercentage: number;
} {
  const totalEstimatedCost = selected.reduce(
    (sum, item) => sum + item.estimatedCost,
    0,
  );
  const remainingBudget = Math.max(
    0,
    input.dailyBudget - totalEstimatedCost,
  );
  return {
    items: selected,
    totalEstimatedCost,
    remainingBudget,
    budgetFitPercentage:
      input.dailyBudget > 0
        ? Math.min(
            100,
            (totalEstimatedCost / input.dailyBudget) * 100,
          )
        : 0,
  };
}

export type OptimizationResult = {
  items: RecommendationItem[];
  totalEstimatedCost: number;
  remainingBudget: number;
  budgetFitPercentage: number;
};

export type AlternativeOptimizationResult = {
  primary: OptimizationResult;
  alternatives: RecommendationAlternative[];
};

export function generateBudgetAlternatives(
  rankedItems: RecommendationItem[],
  input: NormalizedHouseholdInput,
  options?: {
    mode?: RecommendationMode;
    history?: RecommendationHistory;
    limit?: number;
  },
): AlternativeOptimizationResult {
  const mode = options?.mode ?? "ekonomis";
  const history =
    options?.history ?? { version: 1, entries: [] };
  const limit = options?.limit ?? 3;
  const orderedCategories = [
    input.priorityCategory,
    ...categoryOrder.filter(
      (category) => category !== input.priorityCategory,
    ),
  ];
  const categoryCandidates = orderedCategories.map((category) =>
    rankedItems
      .filter(
        (entry) => entry.item.budgetCategory === category,
      )
      .sort(
        (a, b) =>
          candidateQuality(b, input, mode, history) -
          candidateQuality(a, input, mode, history),
      )
      .slice(0, 4),
  );

  const combinations: Array<{
    items: RecommendationItem[];
    quality: number;
    repetitionPenalty: number;
  }> = [];

  function visit(
    categoryIndex: number,
    remaining: number,
    selected: RecommendationItem[],
  ) {
    if (categoryIndex >= categoryCandidates.length) {
      if (selected.length < 2) return;
      const repeated = selected.reduce(
        (sum, item) =>
          sum +
          repetitionPenalty(item, history) *
            (mode === "variatif" ? 1 : 0.25),
        0,
      );
      const diversity = new Set(
        selected.map((item) => item.item.budgetCategory),
      ).size;
      const score = selected.reduce(
        (sum, item) =>
          sum +
          candidateQuality(item, input, mode, history),
        0,
      );
      combinations.push({
        items: selected,
        quality:
          score +
          diversity * (mode === "variatif" ? 8 : 3) -
          repeated,
        repetitionPenalty: repeated,
      });
      return;
    }

    visit(categoryIndex + 1, remaining, selected);
    for (const candidate of categoryCandidates[categoryIndex]) {
      const quantity = quantityForHousehold(
        candidate.item,
        input.householdSize,
      );
      const cost = candidate.item.estimatedPricePerUnit * quantity;
      if (cost > remaining) continue;
      const penalty = repetitionPenalty(candidate, history);
      const adjusted: RecommendationItem = {
        ...candidate,
        quantity,
        estimatedCost: cost,
        repetitionPenalty: penalty,
        finalScore: clamp(candidate.finalScore - penalty),
      };
      visit(
        categoryIndex + 1,
        remaining - cost,
        [...selected, adjusted],
      );
    }
  }

  visit(0, input.dailyBudget, []);

  const unique = new Map<string, (typeof combinations)[number]>();
  combinations.forEach((combination) => {
    const key = combination.items
      .map((item) => item.item.id)
      .sort()
      .join("|");
    if (!unique.has(key)) unique.set(key, combination);
  });

  const sorted = [...unique.values()].sort(
    (a, b) => b.quality - a.quality,
  );
  const selected = sorted.slice(0, limit);
  const primary = selected[0];
  if (!primary) {
    return {
      primary: {
        items: [],
        totalEstimatedCost: 0,
        remainingBudget: input.dailyBudget,
        budgetFitPercentage: 0,
      },
      alternatives: [],
    };
  }

  const toAlternative = (
    combination: (typeof combinations)[number],
    index: number,
  ): RecommendationAlternative => {
    const summary = buildCombination(
      combination.items,
      input,
    );
    const diversityScore =
      (new Set(
        combination.items.map(
          (item) => item.item.budgetCategory,
        ),
      ).size /
        categoryOrder.length) *
      100;
    return {
      id: `alternative-${index + 1}`,
      label:
        index === 0
          ? "Kombinasi utama"
          : `Alternatif ${index}`,
      recommendations: combination.items,
      totalEstimatedCost: summary.totalEstimatedCost,
      remainingBudget: summary.remainingBudget,
      budgetFitPercentage: summary.budgetFitPercentage,
      diversityScore,
      repetitionPenalty: combination.repetitionPenalty,
      foodSecurity: null,
    };
  };

  const alternatives = selected.map(toAlternative);
  const primarySummary = buildCombination(
    primary.items,
    input,
  );
  return {
    primary: primarySummary,
    alternatives,
  };
}

export function optimizeBudget(
  rankedItems: RecommendationItem[],
  input: NormalizedHouseholdInput,
): OptimizationResult {
  return generateBudgetAlternatives(rankedItems, input, {
    limit: 1,
  }).primary;
}
