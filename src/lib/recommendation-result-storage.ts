import type { RecommendationItem, RecommendationResult } from "@/types/recommendation";

export type SavedRecommendation = {
    result: RecommendationResult;
    selectedAlternativeId: string;
    customRecommendations: RecommendationItem[] | null;
    preferenceOverride: string | null;
    savedAt: string;
};

const STORAGE_KEY = "rasional_recommendation_result_v1";

export const RECOMMENDATION_RESULT_EVENT =
    "rasional:recommendation-result-updated";

export function readRecommendationResult(): SavedRecommendation | null {
    if (typeof window === "undefined") return null;

    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;

        const parsed = JSON.parse(raw) as SavedRecommendation;

        if (
            !parsed ||
            parsed.result?.status !== "success" ||
            !Array.isArray(parsed.result.recommendations) ||
            typeof parsed.savedAt !== "string"
        ) {
            return null;
        }

        return parsed;
    } catch {
        return null;
    }
}

export function saveRecommendationResult(
    value: SavedRecommendation,
): void {
    if (typeof window === "undefined") return;

    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(value));

        window.dispatchEvent(
            new CustomEvent(RECOMMENDATION_RESULT_EVENT, {
                detail: value,
            }),
        );
    } catch {
        throw new Error("Hasil rekomendasi gagal disimpan.");
    }
}