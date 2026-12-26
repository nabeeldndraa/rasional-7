"use client";

import { useCallback, useEffect, useState } from "react";
import {
  emptyHouseholdData,
  HOUSEHOLD_DATA_EVENT,
  readHouseholdData,
  saveHouseholdSection,
} from "@/lib/household-storage";
import type { HouseholdData } from "@/types/household";

export function useHouseholdStorage() {
  const [data, setData] = useState<HouseholdData>(emptyHouseholdData);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const result = readHouseholdData();
    const initialTimer = window.setTimeout(() => {
      setData(result.data);
      setError(result.error);
      setIsReady(true);
    }, 0);

    function handleUpdate(event: Event) {
      const customEvent = event as CustomEvent<HouseholdData>;
      if (customEvent.detail) {
        setData(customEvent.detail);
      }
    }

    function handleStorage(event: StorageEvent) {
      if (event.key === "rasional_household_v1") {
        const result = readHouseholdData();
        setData(result.data);
        setError(result.error);
      }
    }

    window.addEventListener(HOUSEHOLD_DATA_EVENT, handleUpdate);
    window.addEventListener("storage", handleStorage);

    return () => {
      window.clearTimeout(initialTimer);
      window.removeEventListener(HOUSEHOLD_DATA_EVENT, handleUpdate);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const saveSection = useCallback(
    <K extends keyof Omit<HouseholdData, "version">>(
      section: K,
      value: HouseholdData[K],
    ): boolean => {
      try {
        const next = saveHouseholdSection(section, value);
        setData(next);
        setError(null);
        return true;
      } catch (saveError) {
        setError(
          saveError instanceof Error
            ? saveError.message
            : "Data gagal disimpan.",
        );
        return false;
      }
    },
    [],
  );

  return {
    data,
    isReady,
    error,
    saveSection,
  };
}
