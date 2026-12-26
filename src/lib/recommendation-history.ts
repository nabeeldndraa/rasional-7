import type {
  RecommendationHistory,
  RecommendationHistoryEntry,
} from "@/types/recommendation";

export const RECOMMENDATION_HISTORY_KEY =
  "rasional_recommendation_history_v1";
export const RECOMMENDATION_HISTORY_EVENT =
  "rasional-recommendation-history-updated";

export const emptyRecommendationHistory: RecommendationHistory = {
  version: 1,
  entries: [],
};

export function readRecommendationHistory(): RecommendationHistory {
  if (typeof window === "undefined") {
    return emptyRecommendationHistory;
  }
  try {
    const raw = window.localStorage.getItem(
      RECOMMENDATION_HISTORY_KEY,
    );
    if (!raw) return emptyRecommendationHistory;
    const parsed = JSON.parse(raw) as RecommendationHistory;
    if (
      parsed.version !== 1 ||
      !Array.isArray(parsed.entries)
    ) {
      return emptyRecommendationHistory;
    }
    return parsed;
  } catch {
    return emptyRecommendationHistory;
  }
}

export function saveRecommendationHistory(
  foodIds: string[],
): RecommendationHistory {
  if (typeof window === "undefined") {
    return emptyRecommendationHistory;
  }
  const current = readRecommendationHistory();
  const now = new Date().toISOString();
  const entries: RecommendationHistoryEntry[] = [
    ...current.entries,
    ...foodIds.map((foodId) => ({
      foodId,
      recommendedAt: now,
    })),
  ].slice(-120);
  const next: RecommendationHistory = {
    version: 1,
    entries,
  };
  window.localStorage.setItem(
    RECOMMENDATION_HISTORY_KEY,
    JSON.stringify(next),
  );
  window.dispatchEvent(
    new CustomEvent(RECOMMENDATION_HISTORY_EVENT, {
      detail: next,
    }),
  );
  return next;
}

export function getRecentFoodFrequency(
  history: RecommendationHistory,
  foodId: string,
  limit = 12,
): number {
  return history.entries
    .slice(-limit)
    .filter((entry) => entry.foodId === foodId).length;
}
