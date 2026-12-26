import type {
  FoodItem,
  NormalizedHouseholdInput,
  RecommendationItem,
} from "../../types/recommendation.ts";
import {
  calculateFinalScore,
  calculateScoreComponents,
} from "./scoring.ts";

function reasonText(
  item: FoodItem,
  components: RecommendationItem["scoreComponents"],
): string {
  if (components.preference >= 80) {
    return `${item.name} sesuai preferensi pangan dan memiliki skor keterjangkauan ${components.affordability.toFixed(0)}.`;
  }
  if (components.affordability >= 70) {
    return `${item.name} dipilih karena relatif terjangkau dan mendukung variasi kategori pangan.`;
  }
  return `${item.name} dipilih sebagai opsi yang seimbang antara kebutuhan, variasi, dan estimasi biaya.`;
}

export function rankFoodItems(
  items: FoodItem[],
  input: NormalizedHouseholdInput,
): RecommendationItem[] {
  return items
    .map((item) => {
      const scoreComponents = calculateScoreComponents(item, input);
      const finalScore = calculateFinalScore(scoreComponents);
      return {
        item,
        quantity: 0,
        estimatedCost: 0,
        finalScore,
        scoreComponents,
        reason: reasonText(item, scoreComponents),
        benefit:
          `${item.nutrition.proteinPer100g.toFixed(1)} g protein per 100 g; ` +
          `${item.nutrition.caloriesPer100g.toFixed(0)} kalori per 100 g.`,
        limitation: item.limitation,
        repetitionPenalty: 0,
        replacementAlternatives: [],
      };
    })
    .sort((a, b) => b.finalScore - a.finalScore);
}
