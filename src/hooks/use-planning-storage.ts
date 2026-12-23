"use client";

import { useCallback, useEffect, useState } from "react";
import {
  emptyPlanningData,
  PLANNING_DATA_EVENT,
  readPlanningData,
  savePlanningSection,
} from "@/lib/planning-storage";
import type { PlanningData } from "@/types/planning";

export function usePlanningStorage() {
  const [data, setData] = useState<PlanningData>(emptyPlanningData);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const result = readPlanningData();
    const timer = window.setTimeout(() => {
      setData(result.data);
      setError(result.error);
      setIsReady(true);
    }, 0);

    function handleUpdate(event: Event) {
      const customEvent = event as CustomEvent<PlanningData>;
      if (customEvent.detail) setData(customEvent.detail);
    }

    function handleStorage(event: StorageEvent) {
      if (event.key === "rasional_planning_v1") {
        const next = readPlanningData();
        setData(next.data);
        setError(next.error);
      }
    }

    window.addEventListener(PLANNING_DATA_EVENT, handleUpdate);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(PLANNING_DATA_EVENT, handleUpdate);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const saveSection = useCallback(
    <K extends keyof Omit<PlanningData, "version">>(
      section: K,
      value: PlanningData[K],
    ): boolean => {
      try {
        const next = savePlanningSection(section, value);
        setData(next);
        setError(null);
        return true;
      } catch (saveError) {
        setError(
          saveError instanceof Error
            ? saveError.message
            : "Data rencana gagal disimpan.",
        );
        return false;
      }
    },
    [],
  );

  return { data, isReady, error, saveSection };
}
