import assert from "node:assert/strict";
import test from "node:test";
import { foodDataset } from "../src/data/food-dataset.ts";
import { calculateBudgetAnalytics } from "../src/lib/budget-analytics.ts";
import {
  addMealEntry,
  clearMealPlan,
  copyPlanDay,
  createAutomaticMealPlan,
  createEmptyMealPlan,
  createMealEntryFromRecommendation,
  getMealPlanSourceStale,
  getMealPlanTotal,
  removeMealEntry,
  updateMealEntry,
} from "../src/lib/planner-engine.ts";
import {
  addManualShoppingItem,
  buildShoppingList,
  getShoppingSummary,
  syncShoppingList,
  updateShoppingItem,
} from "../src/lib/shopping-engine.ts";
import type { ShoppingListData } from "../src/types/planning.ts";
import type { RecommendationItem } from "../src/types/recommendation.ts";

function recommendationFor(
  index: number,
): RecommendationItem {
  const item = foodDataset[index];
  return {
    item,
    quantity: 1,
    estimatedCost: item.estimatedPricePerUnit,
    finalScore: 80,
    scoreComponents: {
      affordability: 80,
      preference: 80,
      householdNeed: 80,
      diversity: 80,
      budgetEfficiency: 80,
    },
    reason: "Tes",
    benefit: "Tes",
    limitation: "Tes",
    repetitionPenalty: 0,
    replacementAlternatives: [],
  };
}

const source = {
  fingerprint: "fingerprint-a",
  recommendations: [
    recommendationFor(0),
    recommendationFor(3),
    recommendationFor(6),
    recommendationFor(9),
  ],
};

test("daily plan can add, update, and remove an entry", () => {
  let plan = createEmptyMealPlan("harian", source);
  const entry = createMealEntryFromRecommendation(
    source.recommendations[0],
    1,
  );
  plan = addMealEntry(plan, 0, "sarapan", entry);
  assert.equal(plan.days[0].slots.sarapan.length, 1);
  plan = updateMealEntry(
    plan,
    0,
    "sarapan",
    entry.id,
    { quantity: 2 },
  );
  assert.equal(plan.days[0].slots.sarapan[0].quantity, 2);
  assert.equal(
    plan.days[0].slots.sarapan[0].estimatedCost,
    foodDataset[0].estimatedPricePerUnit * 2,
  );
  plan = removeMealEntry(
    plan,
    0,
    "sarapan",
    entry.id,
  );
  assert.equal(plan.days[0].slots.sarapan.length, 0);
});

test("weekly plan creates seven days", () => {
  const plan = createEmptyMealPlan("mingguan", source);
  assert.equal(plan.days.length, 7);
});

test("automatic plan distributes recommendation categories", () => {
  const plan = createAutomaticMealPlan("mingguan", source);
  const entries = plan.days.flatMap((day) =>
    Object.values(day.slots).flat(),
  );
  assert.ok(entries.length >= 4);
  assert.ok(
    new Set(entries.map((entry) => entry.budgetCategory)).size >= 3,
  );
});

test("copy day clones entries with new ids", () => {
  let plan = createAutomaticMealPlan("mingguan", source);
  const sourceId =
    plan.days[0].slots.sarapan[0]?.id;
  plan = copyPlanDay(plan, 0, 1);
  const targetId =
    plan.days[1].slots.sarapan[0]?.id;
  assert.ok(sourceId);
  assert.ok(targetId);
  assert.notEqual(sourceId, targetId);
});

test("clear plan removes all entries", () => {
  const plan = createAutomaticMealPlan("mingguan", source);
  const cleared = clearMealPlan(plan);
  assert.equal(
    cleared.days.flatMap((day) =>
      Object.values(day.slots).flat(),
    ).length,
    0,
  );
});

test("stale detection identifies changed source fingerprint", () => {
  const plan = createEmptyMealPlan("harian", source);
  assert.equal(
    getMealPlanSourceStale(plan, "fingerprint-b"),
    true,
  );
  assert.equal(
    getMealPlanSourceStale(plan, "fingerprint-a"),
    false,
  );
});

test("shopping list aggregates duplicate foods", () => {
  let plan = createEmptyMealPlan("harian", source);
  const entry = createMealEntryFromRecommendation(
    source.recommendations[0],
    1,
  );
  plan = addMealEntry(plan, 0, "sarapan", entry);
  plan = addMealEntry(
    plan,
    0,
    "makan-siang",
    {
      ...entry,
      id: "second",
      quantity: 2,
      estimatedCost:
        entry.pricePerUnit * 2,
    },
  );
  const shopping = buildShoppingList(plan);
  assert.equal(shopping.items.length, 1);
  assert.equal(shopping.items[0].quantity, 3);
});

test("shopping sync preserves purchased status", () => {
  let plan = createEmptyMealPlan("harian", source);
  const entry = createMealEntryFromRecommendation(
    source.recommendations[0],
    1,
  );
  plan = addMealEntry(plan, 0, "sarapan", entry);
  let shopping = buildShoppingList(plan);
  shopping = updateShoppingItem(shopping, shopping.items[0].id, {
    purchased: true,
  });
  plan = addMealEntry(
    plan,
    0,
    "makan-malam",
    {
      ...entry,
      id: "third",
      quantity: 1,
      estimatedCost: entry.pricePerUnit,
    },
  );
  const synced = syncShoppingList(plan, shopping);
  assert.equal(synced.items[0].purchased, true);
  assert.equal(synced.items[0].quantity, 2);
  assert.equal(synced.needsSync, false);
});

test("manual shopping item can be added and summarized", () => {
  const shopping: ShoppingListData = {
    items: [],
    sourceFingerprint: null,
    sourcePlanUpdatedAt: null,
    needsSync: false,
    updatedAt: new Date().toISOString(),
  };
  const next = addManualShoppingItem(shopping, {
    name: "Bumbu dapur",
    category: "manual",
    quantity: 2,
    unit: "pak",
    pricePerUnit: 5000,
    purchased: false,
    note: "Harga manual",
  });
  const summary = getShoppingSummary(next);
  assert.equal(summary.totalItems, 1);
  assert.equal(summary.totalCost, 10000);
});

test("budget analytics uses actual plan and shopping totals", () => {
  const plan = createAutomaticMealPlan("harian", source);
  const shopping = buildShoppingList(plan);
  const analytics = calculateBudgetAnalytics(
    {
      totalBudget: 100000,
      period: "harian",
      priorityCategory: "makanan-pokok",
      allocationMethod: "persentase",
      allocations: [],
    },
    plan,
    shopping,
  );
  assert.equal(analytics.plannerCost, getMealPlanTotal(plan));
  assert.equal(analytics.shoppingCost, shopping.items.reduce(
    (sum, item) => sum + item.subtotal,
    0,
  ));
  assert.ok(analytics.categoryBreakdown.length >= 6);
});

test("budget analytics reports over-budget state", () => {
  const plan = createEmptyMealPlan("harian", source);
  const entry = createMealEntryFromRecommendation(
    source.recommendations[0],
    10,
  );
  const withEntry = addMealEntry(
    plan,
    0,
    "sarapan",
    entry,
  );
  const shopping = buildShoppingList(withEntry);
  const analytics = calculateBudgetAnalytics(
    {
      totalBudget: 1000,
      period: "harian",
      priorityCategory: "makanan-pokok",
      allocationMethod: "persentase",
      allocations: [],
    },
    withEntry,
    shopping,
  );
  assert.equal(analytics.overBudget, true);
  assert.ok(
    analytics.insights.some((insight) =>
      insight.includes("melebihi"),
    ),
  );
});
