import { z } from "zod";
import {
  budgetSchema,
  locationSchema,
  profileSchema,
} from "@/features/household/schema";
import type {
  HouseholdCompleteness,
  HouseholdData,
} from "@/types/household";

export const HOUSEHOLD_STORAGE_KEY = "rasional_household_v1";
export const HOUSEHOLD_DATA_EVENT = "rasional-household-data-updated";

const householdDataSchema = z.object({
  version: z.literal(1),
  profile: profileSchema.nullable(),
  location: locationSchema.nullable(),
  budget: budgetSchema.nullable(),
});

export const emptyHouseholdData: HouseholdData = {
  version: 1,
  profile: null,
  location: null,
  budget: null,
};

export type HouseholdStorageRead = {
  data: HouseholdData;
  error: string | null;
};

export function readHouseholdData(): HouseholdStorageRead {
  if (typeof window === "undefined") {
    return { data: emptyHouseholdData, error: null };
  }

  try {
    const raw = window.localStorage.getItem(HOUSEHOLD_STORAGE_KEY);
    if (!raw) {
      return { data: emptyHouseholdData, error: null };
    }

    const parsed = householdDataSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) {
      return {
        data: emptyHouseholdData,
        error:
          "Data lokal tidak dapat dibaca dan telah diabaikan. Silakan isi kembali.",
      };
    }

    return { data: parsed.data, error: null };
  } catch {
    return {
      data: emptyHouseholdData,
      error:
        "Data lokal tidak dapat dibaca. Periksa pengaturan penyimpanan browser.",
    };
  }
}

export function saveHouseholdSection<K extends keyof Omit<HouseholdData, "version">>(
  section: K,
  value: HouseholdData[K],
): HouseholdData {
  if (typeof window === "undefined") {
    throw new Error("Penyimpanan lokal hanya tersedia di browser.");
  }

  const current = readHouseholdData().data;
  const next: HouseholdData = {
    ...current,
    [section]: value,
  };

  try {
    window.localStorage.setItem(HOUSEHOLD_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(
      new CustomEvent(HOUSEHOLD_DATA_EVENT, { detail: next }),
    );
    return next;
  } catch {
    throw new Error(
      "Data gagal disimpan. Periksa pengaturan penyimpanan browser.",
    );
  }
}

export function getHouseholdCompleteness(
  data: HouseholdData,
): HouseholdCompleteness {
  const completedSections = [
    data.profile,
    data.location,
    data.budget,
  ].filter(Boolean).length;

  if (completedSections === 0) {
    return {
      status: "belum-diisi",
      completedSections,
      totalSections: 3,
    };
  }

  if (completedSections < 3) {
    return {
      status: "sebagian",
      completedSections,
      totalSections: 3,
    };
  }

  return {
    status: "lengkap",
    completedSections,
    totalSections: 3,
  };
}
