
import { getRecentFoodFrequency } from "../recommendation-history.ts";
import type {
  FoodCategory,
  NormalizedHouseholdInput,
  RecommendationAlternative,
  RecommendationHistory,
  RecommendationItem,
  RecommendationMode,
} from "../../types/recommendation.ts";

const categoryOrder: FoodCategory[] = [
  "makanan-pokok",
  "protein-hewani",
  "protein-nabati",
  "sayuran",
  "buah-buahan",
  "bahan-tambahan",
];

// Target komposisi rekomendasi, bukan standar kebutuhan gizi.
const categoryTargets: Record<FoodCategory, number> = {
  "makanan-pokok": 1,
  "protein-hewani": 1,
  "protein-nabati": 1,
  sayuran: 2,
  "buah-buahan": 1,
  "bahan-tambahan": 0,
};

const categoryMaximums: Record<FoodCategory, number> = {
  "makanan-pokok": 2,
  "protein-hewani": 2,
  "protein-nabati": 2,
  sayuran: 3,
  "buah-buahan": 2,
  "bahan-tambahan": 2,
};

const MAX_CANDIDATES_PER_CATEGORY = 10;
const BEAM_WIDTH = 300;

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

function matchesMainStaple(
  item: RecommendationItem["item"],
  mainStaple: NormalizedHouseholdInput["mainStaple"],
): boolean {
  if (mainStaple === "lainnya") return false;

  const searchable = [
    item.id,
    item.name,
    item.groupLabel,
    ...item.tags,
  ]
    .join(" ")
    .toLowerCase();

  return searchable.includes(mainStaple.toLowerCase());
}

function candidateQuality(
  item: RecommendationItem,
  input: NormalizedHouseholdInput,
  mode: RecommendationMode,
  history: RecommendationHistory,
): number {
  const fullPenalty = repetitionPenalty(item, history);

  const effectivePenalty =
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
    mode === "variatif"
      ? (100 - fullPenalty) * 0.08
      : 0;

  const variationBonus =
    mode === "variatif"
      ? deterministicVariationBonus(item.item.id) * 2
      : 0;

  const priorityBonus =
    item.item.budgetCategory === input.priorityCategory
      ? 4
      : 0;

  const stapleBonus =
    item.item.category === "makanan-pokok"
      ? matchesMainStaple(item.item, input.mainStaple)
        ? 24
        : input.mainStaple === "lainnya"
          ? 0
          : -5
      : 0;

  return (
    item.finalScore +
    affordabilityBonus +
    diversityBonus +
    historyBonus +
    variationBonus +
    priorityBonus +
    stapleBonus -
    effectivePenalty
  );
}

type PreparedCandidate = {
  item: RecommendationItem;
  cost: number;
  quality: number;
  penalty: number;
};

type CombinationState = {
  items: RecommendationItem[];
  totalCost: number;
  quality: number;
  repetitionPenalty: number;
};

function prepareCandidate(
  candidate: RecommendationItem,
  input: NormalizedHouseholdInput,
  mode: RecommendationMode,
  history: RecommendationHistory,
): PreparedCandidate {
  const quantity = quantityForHousehold(
    candidate.item,
    input.householdSize,
  );

  const cost =
    candidate.item.estimatedPricePerUnit * quantity;

  const fullPenalty = repetitionPenalty(candidate, history);

  const effectivePenalty =
    mode === "variatif"
      ? fullPenalty
      : fullPenalty * 0.25;

  const adjustedItem: RecommendationItem = {
    ...candidate,
    quantity,
    estimatedCost: cost,
    repetitionPenalty: fullPenalty,
    finalScore: clamp(
      candidate.finalScore - effectivePenalty,
    ),
  };

  return {
    item: adjustedItem,
    cost,
    quality: candidateQuality(
      candidate,
      input,
      mode,
      history,
    ),
    penalty: effectivePenalty,
  };
}

function categoryCompositionBonus(
  category: FoodCategory,
  count: number,
): number {
  if (category === "bahan-tambahan") {
    return count > 0 ? 3 : 0;
  }

  const target = categoryTargets[category];

  if (count === 0) return -10;
  if (count >= target) return 18;

  return 8;
}

function countFulfilledTargets(
  items: RecommendationItem[],
): number {
  return categoryOrder.reduce((total, category) => {
    const target = categoryTargets[category];

    if (target === 0) return total;

    const count = items.filter(
      (entry) => entry.item.category === category,
    ).length;

    return total + (count >= target ? 1 : 0);
  }, 0);
}

function generateSubsets(
  candidates: PreparedCandidate[],
  maximum: number,
): PreparedCandidate[][] {
  const results: PreparedCandidate[][] = [[]];

  function visit(
    startIndex: number,
    selected: PreparedCandidate[],
  ): void {
    if (selected.length >= maximum) return;

    for (
      let index = startIndex;
      index < candidates.length;
      index++
    ) {
      const next = [...selected, candidates[index]];

      results.push(next);
      visit(index + 1, next);
    }
  }

  visit(0, []);

  return results;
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
    options?.history ?? {
      version: 1,
      entries: [],
    };

  const limit = Math.max(
    1,
    Math.floor(options?.limit ?? 3),
  );

  const categories = [...categoryOrder];

  const candidatesByCategory = new Map<
    FoodCategory,
    PreparedCandidate[]
  >();

  for (const category of categories) {
    const candidates = rankedItems
      .filter((entry) => entry.item.category === category)
      .map((entry) =>
        prepareCandidate(entry, input, mode, history),
      )
      .filter(
        (entry) =>
          entry.cost <= input.dailyBudget &&
          entry.cost > 0,
      )
      .sort((a, b) => {
        // Jika beras dipilih, kandidat beras didahulukan.
        if (category === "makanan-pokok") {
          const aPreferred = matchesMainStaple(
            a.item.item,
            input.mainStaple,
          );

          const bPreferred = matchesMainStaple(
            b.item.item,
            input.mainStaple,
          );

          if (aPreferred !== bPreferred) {
            return Number(bPreferred) - Number(aPreferred);
          }
        }

        return b.quality - a.quality;
      })
      .slice(0, MAX_CANDIDATES_PER_CATEGORY);

    candidatesByCategory.set(category, candidates);
  }

  // Pastikan pilihan makanan pokok pengguna masuk
  // jika kandidat yang cocok tersedia.
  const stapleCandidates =
    candidatesByCategory.get("makanan-pokok") ?? [];

  const preferredStaples = stapleCandidates.filter(
    (entry) =>
      matchesMainStaple(entry.item.item, input.mainStaple),
  );

  const hasPreferredStaple =
    input.mainStaple !== "lainnya" &&
    preferredStaples.length > 0;

  let beam: CombinationState[] = [
    {
      items: [],
      totalCost: 0,
      quality: 0,
      repetitionPenalty: 0,
    },
  ];

  for (const category of categories) {
    const candidates =
      candidatesByCategory.get(category) ?? [];

    let subsets = generateSubsets(
      candidates,
      categoryMaximums[category],
    );

    // Ketika pilihan pokok tersedia, kombinasi yang tidak
    // menyertakannya tidak diteruskan.
    if (category === "makanan-pokok" && hasPreferredStaple) {
      subsets = subsets.filter(
        (subset) =>
          subset.some((entry) =>
            matchesMainStaple(
              entry.item.item,
              input.mainStaple,
            ),
          ),
      );
    }

    const nextBeam: CombinationState[] = [];

    for (const state of beam) {
      for (const subset of subsets) {
        const subsetCost = subset.reduce(
          (sum, entry) => sum + entry.cost,
          0,
        );

        const totalCost = state.totalCost + subsetCost;

        if (totalCost > input.dailyBudget) continue;

        const subsetQuality = subset.reduce(
          (sum, entry) => sum + entry.quality,
          0,
        );

        const subsetPenalty = subset.reduce(
          (sum, entry) => sum + entry.penalty,
          0,
        );

        const nextItems = [
          ...state.items,
          ...subset.map((entry) => entry.item),
        ];

        const compositionBonus = categoryCompositionBonus(
          category,
          subset.length,
        );

        nextBeam.push({
          items: nextItems,
          totalCost,
          quality:
            state.quality +
            subsetQuality +
            compositionBonus,
          repetitionPenalty:
            state.repetitionPenalty + subsetPenalty,
        });
      }
    }

    // Utamakan kombinasi yang memenuhi lebih banyak
    // target kategori, baru bandingkan skor kualitas.
    nextBeam.sort((a, b) => {
      const aFulfilled = countFulfilledTargets(a.items);
      const bFulfilled = countFulfilledTargets(b.items);

      if (aFulfilled !== bFulfilled) {
        return bFulfilled - aFulfilled;
      }

      return b.quality - a.quality;
    });

    beam = nextBeam.slice(0, BEAM_WIDTH);

    if (beam.length === 0) break;
  }

  const unique = new Map<string, CombinationState>();

  for (const combination of beam) {
    if (combination.items.length < 2) continue;

    const key = combination.items
      .map((item) => item.item.id)
      .sort()
      .join("|");

    if (!unique.has(key)) {
      unique.set(key, combination);
    }
  }

  const sorted = [...unique.values()].sort((a, b) => {
    const aFulfilled = countFulfilledTargets(a.items);
    const bFulfilled = countFulfilledTargets(b.items);

    if (aFulfilled !== bFulfilled) {
      return bFulfilled - aFulfilled;
    }

    return b.quality - a.quality;
  });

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
    combination: CombinationState,
    index: number,
  ): RecommendationAlternative => {
    const summary = buildCombination(
      combination.items,
      input,
    );

    const diversityScore =
      (new Set(
        combination.items.map(
          (item) => item.item.category,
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
  return generateBudgetAlternatives(
    rankedItems,
    input,
    { limit: 1 },
  ).primary;
}
