import type { HouseholdBudget } from "@/types/household";
import type {
  MealPlanData,
  ShoppingListData,
} from "@/types/planning";
import type { FoodCategory } from "@/types/recommendation";

export type BudgetCategoryBreakdown = {
  category: FoodCategory;
  label: string;
  cost: number;
  percentage: number;
};

export type BudgetAnalyticsResult = {
  totalBudget: number;
  period: HouseholdBudget["period"];
  plannerCost: number;
  shoppingCost: number;
  remainingBudget: number;
  usedPercentage: number;
  overBudget: boolean;
  categoryBreakdown: BudgetCategoryBreakdown[];
  insights: string[];
};

const categoryLabels: Record<FoodCategory, string> = {
  "makanan-pokok": "Makanan pokok",
  "protein-hewani": "Protein hewani",
  "protein-nabati": "Protein nabati",
  sayuran: "Sayuran",
  "buah-buahan": "Buah-buahan",
  "bahan-tambahan": "Bahan pangan tambahan",
};

export function calculateBudgetAnalytics(
  budget: HouseholdBudget | null,
  mealPlan: MealPlanData | null,
  shoppingList: ShoppingListData | null,
): BudgetAnalyticsResult {
  const totalBudget = budget?.totalBudget ?? 0;
  const period = budget?.period ?? "bulanan";
  const plannerCost =
    mealPlan?.days.reduce(
      (sum, day) =>
        sum +
        Object.values(day.slots).reduce(
          (slotSum, entries) =>
            slotSum +
            entries.reduce(
              (entrySum, entry) =>
                entrySum + entry.estimatedCost,
              0,
            ),
          0,
        ),
      0,
    ) ?? 0;
  const shoppingCost =
    shoppingList?.items.reduce(
      (sum, item) => sum + item.subtotal,
      0,
    ) ?? 0;
  const remainingBudget = totalBudget - shoppingCost;
  const usedPercentage =
    totalBudget > 0
      ? (shoppingCost / totalBudget) * 100
      : 0;

  const categoryMap = new Map<FoodCategory, number>();
  mealPlan?.days.forEach((day) => {
    Object.values(day.slots).forEach((entries) => {
      entries.forEach((entry) => {
        categoryMap.set(
          entry.category,
          (categoryMap.get(entry.category) ?? 0) +
            entry.estimatedCost,
        );
      });
    });
  });

  const categoryBreakdown = (
    Object.keys(categoryLabels) as FoodCategory[]
  ).map((category) => {
    const cost = categoryMap.get(category) ?? 0;
    return {
      category,
      label: categoryLabels[category],
      cost,
      percentage:
        plannerCost > 0 ? (cost / plannerCost) * 100 : 0,
    };
  });

  const insights: string[] = [];
  const largest = categoryBreakdown.reduce(
    (current, item) =>
      item.cost > current.cost ? item : current,
    categoryBreakdown[0],
  );
  if (largest.cost > 0) {
    insights.push(
      `Estimasi terbesar berasal dari ${largest.label.toLowerCase()}.`,
    );
  }
  if (remainingBudget > 0) {
    insights.push(
      `Masih terdapat sisa anggaran sebesar ${remainingBudget.toLocaleString("id-ID")} rupiah.`,
    );
  }
  if (shoppingCost > totalBudget && totalBudget > 0) {
    insights.push(
      "Estimasi kebutuhan belanja melebihi anggaran yang tersedia.",
    );
  }
  const missingCategories = categoryBreakdown.filter(
    (item) => item.cost === 0,
  );
  if (missingCategories.length > 0) {
    insights.push(
      `${missingCategories.length} kategori belum terwakili dalam rencana konsumsi.`,
    );
  }

  return {
    totalBudget,
    period,
    plannerCost,
    shoppingCost,
    remainingBudget,
    usedPercentage,
    overBudget: shoppingCost > totalBudget && totalBudget > 0,
    categoryBreakdown,
    insights,
  };
}
