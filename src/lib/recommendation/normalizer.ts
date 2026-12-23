import { locationProvinces } from "../../data/locations.ts";
import type {
  HouseholdData,
  HouseholdProfile,
} from "../../types/household.ts";
import type {
  NormalizedHouseholdInput,
  RecommendationResult,
} from "../../types/recommendation.ts";

const periodDivisor = {
  harian: 1,
  mingguan: 7,
  bulanan: 30,
} as const;

export type NormalizationResult = {
  input: NormalizedHouseholdInput | null;
  missingFields: string[];
};

function locationLabel(
  location: HouseholdData["location"],
): string {
  if (!location) return "Belum dipilih";
  const province = locationProvinces.find(
    (item) => item.id === location.province,
  );
  const city = province?.cities.find(
    (item) => item.id === location.cityId,
  );
  return city
    ? `${city.label}, ${province?.label ?? ""}`
    : "Lokasi lokal belum dikenali";
}

export function normalizeHouseholdData(
  data: HouseholdData,
): NormalizationResult {
  const missingFields: string[] = [];
  const profile = data.profile;
  const budget = data.budget;

  if (!profile) {
    missingFields.push("profil rumah tangga");
  } else {
    if (!profile.headName.trim()) {
      missingFields.push("nama kepala rumah tangga");
    }
    if (!profile.members.length) {
      missingFields.push("anggota rumah tangga");
    }
    if (!profile.preferences.trim()) {
      missingFields.push("preferensi pangan");
    }
  }

  if (!budget) {
    missingFields.push("anggaran");
  } else {
    if (!Number.isFinite(budget.totalBudget) || budget.totalBudget <= 0) {
      missingFields.push("total anggaran");
    }
    if (!budget.period) {
      missingFields.push("periode anggaran");
    }
  }

  if (missingFields.length || !profile || !budget) {
    return { input: null, missingFields };
  }

  const dailyBudget =
    budget.totalBudget / periodDivisor[budget.period];

  return {
    input: {
      householdSize: profile.members.length,
      memberAgeGroups: profile.members.map(
        (member) => member.ageGroup,
      ),
      activityLevels: profile.members.map(
        (member) => member.activityLevel,
      ),
      location: data.location,
      locationLabel: locationLabel(data.location),
      originalBudget: budget.totalBudget,
      period: budget.period,
      dailyBudget,
      priorityCategory: budget.priorityCategory,
      mainStaple: profile.mainStaple,
      preferences: profile.preferences,
      allergyText: profile.allergies ?? "",
      specialNotes: profile.specialNotes ?? "",
    },
    missingFields: [],
  };
}

export function createRecommendationFingerprint(
  data: HouseholdData,
  preferenceOverride?: string,
  mode?: "ekonomis" | "variatif",
  historySignature?: string,
): string {
  const relevant = {
    profile: data.profile
      ? {
          ...data.profile,
          preferences: preferenceOverride ?? data.profile.preferences,
        }
      : null,
    location: data.location,
    budget: data.budget,
    mode: mode ?? "ekonomis",
    historySignature: historySignature ?? "",
  };
  return JSON.stringify(relevant);
}

export function createIncompleteResult(
  data: HouseholdData,
  preferenceOverride?: string,
): RecommendationResult {
  const normalization = normalizeHouseholdData(data);
  return {
    status: "incomplete",
    inputFingerprint: createRecommendationFingerprint(
      data,
      preferenceOverride,
    ),
    normalizedInput: null,
    recommendations: [],
    alternatives: [],
    mode: "ekonomis",
    historyApplied: false,
    rankedItems: [],
    totalEstimatedCost: 0,
    remainingBudget: 0,
    budgetFitPercentage: 0,
    foodSecurity: null,
    missingFields: normalization.missingFields,
    message:
      "Lengkapi profil rumah tangga dan anggaran sebelum menghasilkan rekomendasi.",
    filteredOutCount: 0,
    filteredOutReasons: [],
  };
}

export function getProfileCompletionText(
  profile: HouseholdProfile | null,
): string {
  if (!profile) return "Profil belum diisi.";
  return `${profile.members.length} anggota rumah tangga tercatat.`;
}
