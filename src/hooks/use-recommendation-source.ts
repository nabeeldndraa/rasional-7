"use client";

import { useMemo } from "react";
import { useHouseholdStorage } from "@/hooks/use-household-storage";
import { generateRecommendation } from "@/lib/recommendation-engine";
import { createRecommendationFingerprint } from "@/lib/recommendation/normalizer";

export function useRecommendationSource() {
  const household = useHouseholdStorage();
  const result = useMemo(
    () => generateRecommendation(household.data),
    [household.data],
  );
  const fingerprint = useMemo(
    () => createRecommendationFingerprint(household.data),
    [household.data],
  );

  return {
    household,
    result,
    fingerprint,
    isReady: household.isReady,
    error: household.error,
  };
}
