"use client";

import { useCallback, useEffect, useState } from "react";
import {
  emptyRecommendationHistory,
  readRecommendationHistory,
  RECOMMENDATION_HISTORY_EVENT,
  saveRecommendationHistory,
} from "@/lib/recommendation-history";
import type { RecommendationHistory } from "@/types/recommendation";

export function useRecommendationHistory() {
  const [history, setHistory] =
    useState<RecommendationHistory>(
      emptyRecommendationHistory,
    );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setHistory(readRecommendationHistory());
    }, 0);
    function handleUpdate(event: Event) {
      const customEvent =
        event as CustomEvent<RecommendationHistory>;
      if (customEvent.detail) setHistory(customEvent.detail);
    }
    window.addEventListener(
      RECOMMENDATION_HISTORY_EVENT,
      handleUpdate,
    );
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(
        RECOMMENDATION_HISTORY_EVENT,
        handleUpdate,
      );
    };
  }, []);

  const record = useCallback((foodIds: string[]) => {
    const next = saveRecommendationHistory(foodIds);
    setHistory(next);
    return next;
  }, []);

  return { history, record };
}
