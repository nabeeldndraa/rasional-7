import { foodDataset } from "../data/food-dataset.ts";
import type { HouseholdData } from "../types/household.ts";
import type {
  FoodItem,
  RecommendationHistory,
  RecommendationItem,
  RecommendationMode,
  RecommendationResult,
} from "../types/recommendation.ts";
import { filterFoodDataset } from "./recommendation/filter.ts";
import { analyzeFoodSecurity } from "./recommendation/food-security.ts";
import {
  createIncompleteResult,
  createRecommendationFingerprint,
  normalizeHouseholdData,
} from "./recommendation/normalizer.ts";
import { generateBudgetAlternatives } from "./recommendation/optimizer.ts";
import { rankFoodItems } from "./recommendation/ranking.ts";

export type RecommendationEngineOptions = {
  dataset?: FoodItem[];
  preferenceOverride?: string;
  mode?: RecommendationMode;
  history?: RecommendationHistory;
};

function withReplacementAlternatives(
  items: RecommendationItem[],
  rankedItems: RecommendationItem[],
): RecommendationItem[] {
  return items.map((current) => {
    const alternatives = rankedItems
      .filter(
        (candidate) =>
          candidate.item.id !== current.item.id &&
          candidate.item.budgetCategory ===
            current.item.budgetCategory,
      )
      .slice(0, 3)
      .map((candidate) => {
        const priceDifference =
          candidate.item.estimatedPricePerUnit -
          current.item.estimatedPricePerUnit;
        return {
          itemId: candidate.item.id,
          name: candidate.item.name,
          category: candidate.item.category,
          pricePerUnit:
            candidate.item.estimatedPricePerUnit,
          priceDifference,
          reason:
            priceDifference < 0
              ? `${candidate.item.name} dapat menurunkan estimasi biaya pada kategori yang sama.`
              : `${candidate.item.name} mempertahankan kategori dengan variasi bahan yang berbeda.`,
        };
      });
    return {
      ...current,
      replacementAlternatives: alternatives,
    };
  });
}

export function replaceRecommendationItem(
  recommendations: RecommendationItem[],
  itemId: string,
  replacementItemId: string,
  rankedItems: RecommendationItem[],
  householdSize: number,
  dailyBudget: number,
): RecommendationItem[] | null {
  const current = recommendations.find(
    (item) => item.item.id === itemId,
  );
  const replacement = rankedItems.find(
    (item) => item.item.id === replacementItemId,
  );
  if (
    !current ||
    !replacement ||
    current.item.budgetCategory !==
      replacement.item.budgetCategory
  ) {
    return null;
  }
  const quantity = Math.max(
    1,
    Math.ceil(
      replacement.item.quantityPerMember * householdSize,
    ),
  );
  const replacementCost =
    replacement.item.estimatedPricePerUnit * quantity;
  const currentCost = current.estimatedCost;
  const totalCost =
    recommendations.reduce(
      (sum, item) => sum + item.estimatedCost,
      0,
    ) -
    currentCost +
    replacementCost;
  if (totalCost > dailyBudget) return null;

  return recommendations.map((item) =>
    item.item.id === itemId
      ? {
          ...replacement,
          quantity,
          estimatedCost: replacementCost,
          replacementAlternatives: [],
        }
      : item,
  );
}

export function generateRecommendation(
  householdData: HouseholdData,
  options: RecommendationEngineOptions = {},
): RecommendationResult {
  const dataset = options.dataset ?? foodDataset;
  const mode = options.mode ?? "ekonomis";
  const history =
    options.history ?? { version: 1, entries: [] };
  const fingerprint = createRecommendationFingerprint(
    householdData,
    options.preferenceOverride,
    mode,
    JSON.stringify(history.entries.slice(-12)),
  );
  const normalization = normalizeHouseholdData(householdData);

  if (!normalization.input) {
    return {
      ...createIncompleteResult(
        householdData,
        options.preferenceOverride,
      ),
      mode,
      historyApplied: history.entries.length > 0,
      alternatives: [],
    };
  }

  if (dataset.length === 0) {
    return {
      status: "empty-dataset",
      inputFingerprint: fingerprint,
      normalizedInput: normalization.input,
      recommendations: [],
      alternatives: [],
      mode,
      historyApplied: history.entries.length > 0,
      rankedItems: [],
      totalEstimatedCost: 0,
      remainingBudget: normalization.input.dailyBudget,
      budgetFitPercentage: 0,
      foodSecurity: null,
      missingFields: [],
      message:
        "Dataset pangan kosong. Tambahkan data pangan sebelum menghasilkan rekomendasi.",
      filteredOutCount: 0,
      filteredOutReasons: [],
    };
  }

  const input = {
    ...normalization.input,
    preferences:
      options.preferenceOverride ??
      normalization.input.preferences,
  };
  const filtered = filterFoodDataset(dataset, input);
  const rankedItems = rankFoodItems(filtered.eligible, input);

  if (rankedItems.length === 0) {
    return {
      status: "no-combination",
      inputFingerprint: fingerprint,
      normalizedInput: input,
      recommendations: [],
      alternatives: [],
      mode,
      historyApplied: history.entries.length > 0,
      rankedItems: [],
      totalEstimatedCost: 0,
      remainingBudget: input.dailyBudget,
      budgetFitPercentage: 0,
      foodSecurity: null,
      missingFields: [],
      message:
        "Tidak ada pangan yang tersisa setelah filter pantangan dan alergi.",
      filteredOutCount: filtered.filteredOutCount,
      filteredOutReasons: filtered.filteredOutReasons,
    };
  }

  const optimization = generateBudgetAlternatives(
    rankedItems,
    input,
    {
      mode,
      history,
      limit: 3,
    },
  );
  if (optimization.primary.items.length < 2) {
    return {
      status: "no-combination",
      inputFingerprint: fingerprint,
      normalizedInput: input,
      recommendations: [],
      alternatives: [],
      mode,
      historyApplied: history.entries.length > 0,
      rankedItems,
      totalEstimatedCost: 0,
      remainingBudget: input.dailyBudget,
      budgetFitPercentage: 0,
      foodSecurity: null,
      missingFields: [],
      message:
        "Tidak ditemukan kombinasi dengan minimal dua kategori yang sesuai batas anggaran.",
      filteredOutCount: filtered.filteredOutCount,
      filteredOutReasons: filtered.filteredOutReasons,
    };
  }

  const primaryItems = withReplacementAlternatives(
    optimization.primary.items,
    rankedItems,
  );
  const foodSecurity = analyzeFoodSecurity(
    primaryItems,
    input,
  );
  const alternatives = optimization.alternatives.map(
    (alternative, index) => {
      const items = withReplacementAlternatives(
        alternative.recommendations,
        rankedItems,
      );
      return {
        ...alternative,
        id:
          index === 0
            ? "kombinasi-utama"
            : `alternatif-${index + 1}`,
        label:
          index === 0
            ? "Kombinasi utama"
            : `Alternatif ${index}`,
        recommendations: items,
        foodSecurity: analyzeFoodSecurity(items, input),
      };
    },
  );

  return {
    status: "success",
    inputFingerprint: fingerprint,
    normalizedInput: input,
    recommendations: primaryItems,
    alternatives,
    mode,
    historyApplied: history.entries.length > 0,
    rankedItems,
    totalEstimatedCost:
      optimization.primary.totalEstimatedCost,
    remainingBudget:
      optimization.primary.remainingBudget,
    budgetFitPercentage:
      optimization.primary.budgetFitPercentage,
    foodSecurity,
    missingFields: [],
    message:
      "Rekomendasi berhasil dihitung dari data rumah tangga dan dataset simulasi.",
    filteredOutCount: filtered.filteredOutCount,
    filteredOutReasons: filtered.filteredOutReasons,
  };
}
