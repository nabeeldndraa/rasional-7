"use client";

import { useEffect, useState } from "react";
import {
  readRecommendationResult,
  RECOMMENDATION_RESULT_EVENT,
  type SavedRecommendation,
} from "@/lib/recommendation-result-storage";

export function useRecommendationResult() {
  const [savedResult, setSavedResult] =
    useState<SavedRecommendation | null>(null);

  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSavedResult(readRecommendationResult());
      setIsReady(true);
    }, 0);

    function handleUpdate(event: Event) {
      const customEvent =
        event as CustomEvent<SavedRecommendation>;

      if (customEvent.detail) {
        setSavedResult(customEvent.detail);
      }
    }

    function handleStorage(event: StorageEvent) {
      if (event.key === "rasional_recommendation_result_v1") {
        setSavedResult(readRecommendationResult());
      }
    }

    window.addEventListener(
      RECOMMENDATION_RESULT_EVENT,
      handleUpdate,
    );

    window.addEventListener("storage", handleStorage);

    return () => {
      window.clearTimeout(timer);

      window.removeEventListener(
        RECOMMENDATION_RESULT_EVENT,
        handleUpdate,
      );

      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  return { savedResult, isReady };
}