import type {
  BudgetPeriod,
  HouseholdLocation,
  HouseholdProfile,
} from "./household";

export type FoodCategory =
  | "makanan-pokok"
  | "protein-hewani"
  | "protein-nabati"
  | "sayuran"
  | "buah-buahan"
  | "bahan-tambahan";

export type BudgetCategory =
  | "makanan-pokok"
  | "protein-hewani"
  | "protein-nabati"
  | "sayur-buah"
  | "bahan-tambahan";

export type FoodStatus = "simulasi" | "terverifikasi";

export type FoodNutrition = {
  caloriesPer100g: number;
  proteinPer100g: number;
  fatPer100g: number;
  carbohydratesPer100g: number;
  fiberPer100g: number;
};

export type FoodItem = {
  id: string;
  name: string;
  image?: string;
  category: FoodCategory;
  budgetCategory: BudgetCategory;
  groupLabel: string;
  unit: string;
  estimatedPricePerUnit: number;
  quantityPerMember: number;
  nutrition: FoodNutrition;
  tags: string[];
  allergenTags: string[];
  sourceLabel: string;
  status: FoodStatus;
  limitation: string;
};

export type NormalizedHouseholdInput = {
  householdSize: number;
  memberAgeGroups: HouseholdProfile["members"][number]["ageGroup"][];
  activityLevels: HouseholdProfile["members"][number]["activityLevel"][];
  location: HouseholdLocation | null;
  locationLabel: string;
  originalBudget: number;
  period: BudgetPeriod;
  dailyBudget: number;
  priorityCategory: BudgetCategory;
  mainStaple: HouseholdProfile["mainStaple"];
  preferences: string;
  allergyText: string;
  specialNotes: string;
};

export type RecommendationScoreComponents = {
  affordability: number;
  preference: number;
  householdNeed: number;
  diversity: number;
  budgetEfficiency: number;
};

export type RecommendationMode = "ekonomis" | "variatif";

export type RecommendationHistoryEntry = {
  foodId: string;
  recommendedAt: string;
};

export type RecommendationHistory = {
  version: 1;
  entries: RecommendationHistoryEntry[];
};

export type ReplacementAlternative = {
  itemId: string;
  name: string;
  category: FoodCategory;
  pricePerUnit: number;
  priceDifference: number;
  reason: string;
};

export type RecommendationItem = {
  item: FoodItem;
  quantity: number;
  estimatedCost: number;
  finalScore: number;
  scoreComponents: RecommendationScoreComponents;
  reason: string;
  benefit: string;
  limitation: string;
  repetitionPenalty: number;
  replacementAlternatives: ReplacementAlternative[];
};

export type RecommendationAlternative = {
  id: string;
  label: string;
  recommendations: RecommendationItem[];
  totalEstimatedCost: number;
  remainingBudget: number;
  budgetFitPercentage: number;
  diversityScore: number;
  repetitionPenalty: number;
  foodSecurity: FoodSecurityIndicators | null;
};

export type FoodSecurityIndicators = {
  availability: number;
  access: number;
  utilization: number;
  stability: number;
  overall: number;
  explanation: string[];
};

export type RecommendationStatus =
  | "success"
  | "incomplete"
  | "empty-dataset"
  | "no-combination";

export type RecommendationResult = {
  status: RecommendationStatus;
  inputFingerprint: string;
  normalizedInput: NormalizedHouseholdInput | null;
  recommendations: RecommendationItem[];
  alternatives: RecommendationAlternative[];
  mode: RecommendationMode;
  historyApplied: boolean;
  rankedItems: RecommendationItem[];
  totalEstimatedCost: number;
  remainingBudget: number;
  budgetFitPercentage: number;
  foodSecurity: FoodSecurityIndicators | null;
  missingFields: string[];
  message: string;
  filteredOutCount: number;
  filteredOutReasons: string[];
};
