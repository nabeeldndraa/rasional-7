import type {
  BudgetCategory,
  FoodCategory,
  RecommendationItem,
} from "./recommendation";

export type PlanningPeriod = "harian" | "mingguan";

export type MealSlot =
  | "sarapan"
  | "makan-siang"
  | "makan-malam"
  | "camilan";

export type MealPlanEntry = {
  id: string;
  foodId: string;
  name: string;
  category: FoodCategory;
  budgetCategory: BudgetCategory;
  quantity: number;
  unit: string;
  pricePerUnit: number;
  estimatedCost: number;
  note?: string;
};

export type MealPlanDay = {
  dayIndex: number;
  label: string;
  slots: Record<MealSlot, MealPlanEntry[]>;
};

export type MealPlanData = {
  period: PlanningPeriod;
  activeDayIndex: number;
  days: MealPlanDay[];
  sourceFingerprint: string | null;
  sourceUpdatedAt: string | null;
  updatedAt: string;
};

export type ShoppingListItem = {
  id: string;
  foodId: string | null;
  name: string;
  category: FoodCategory | "manual";
  quantity: number;
  unit: string;
  pricePerUnit: number;
  subtotal: number;
  purchased: boolean;
  note?: string;
  isManual: boolean;
};

export type ShoppingListData = {
  items: ShoppingListItem[];
  sourceFingerprint: string | null;
  sourcePlanUpdatedAt: string | null;
  needsSync: boolean;
  updatedAt: string;
};

export type PlanningData = {
  version: 1;
  mealPlan: MealPlanData | null;
  shoppingList: ShoppingListData | null;
};

export type PlannerRecommendationSource = {
  fingerprint: string;
  recommendations: RecommendationItem[];
};
