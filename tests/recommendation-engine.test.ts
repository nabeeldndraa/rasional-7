import assert from "node:assert/strict";
import test from "node:test";
import {
  generateRecommendation,
  replaceRecommendationItem,
} from "../src/lib/recommendation-engine.ts";
import type { HouseholdData } from "../src/types/household.ts";

function createHousehold(overrides?: {
  householdSize?: number;
  budget?: number;
  period?: "harian" | "mingguan" | "bulanan";
  preferences?: string;
  allergies?: string;
  specialNotes?: string;
}): HouseholdData {
  const householdSize = overrides?.householdSize ?? 1;
  return {
    version: 1,
    profile: {
      headName: "Budi",
      members: Array.from({ length: householdSize }, (_, index) => ({
        id: `member-${index}`,
        name: `Anggota ${index + 1}`,
        ageGroup: index === 0 ? "dewasa" : "anak",
        activityLevel: index === 0 ? "sedang" : "rendah",
      })),
      mainStaple: "beras",
      preferences: overrides?.preferences ?? "makanan lokal",
      allergies: overrides?.allergies,
      specialNotes: overrides?.specialNotes,
      nutritionPriorities: [],
      foodPreferences: [],
      specialConditions: [],
      goals: [],
    },
    location: {
      province: "jawa-barat",
      cityId: "bandung",
      district: "Coblong",
    },
    budget: {
      totalBudget: overrides?.budget ?? 100000,
      period: overrides?.period ?? "harian",
      priorityCategory: "makanan-pokok",
      allocationMethod: "persentase",
      allocations: [
        {
          category: "makanan-pokok",
          percentage: 40,
          nominal: 0,
        },
        {
          category: "protein-hewani",
          percentage: 20,
          nominal: 0,
        },
        {
          category: "protein-nabati",
          percentage: 15,
          nominal: 0,
        },
        {
          category: "sayur-buah",
          percentage: 15,
          nominal: 0,
        },
        {
          category: "bahan-tambahan",
          percentage: 10,
          nominal: 0,
        },
      ],
    },
  };
}

test("one-member household produces a recommendation", () => {
  const result = generateRecommendation(createHousehold());
  assert.equal(result.status, "success");
  assert.equal(result.normalizedInput?.householdSize, 1);
  assert.ok(result.recommendations.length >= 2);
});

test("multiple-member household uses household size", () => {
  const result = generateRecommendation(
    createHousehold({ householdSize: 4 }),
  );
  assert.equal(result.status, "success");
  assert.equal(result.normalizedInput?.householdSize, 4);
  assert.ok(
    result.recommendations.every(
      (item) => item.quantity >= 1,
    ),
  );
});

test("small budget returns honest no-combination result", () => {
  const result = generateRecommendation(
    createHousehold({ budget: 1 }),
  );
  assert.equal(result.status, "no-combination");
  assert.match(result.message, /kombinasi/i);
});

test("large budget can produce a broader combination", () => {
  const result = generateRecommendation(
    createHousehold({ budget: 500000 }),
  );
  assert.equal(result.status, "success");
  assert.ok(result.recommendations.length >= 4);
});

test("preference override changes ranking", () => {
  const data = createHousehold({ preferences: "beras" });
  const original = generateRecommendation(data);
  const changed = generateRecommendation(data, {
    preferenceOverride: "jagung",
  });
  assert.notEqual(
    original.rankedItems[0]?.item.id,
    changed.rankedItems[0]?.item.id,
  );
  assert.equal(changed.rankedItems[0]?.item.id, "jagung");
});

test("pantangan preference filters matching food", () => {
  const result = generateRecommendation(
    createHousehold({ preferences: "tidak suka ikan" }),
  );
  assert.ok(
    result.rankedItems.every(
      (item) => item.item.id !== "ikan-segar",
    ),
  );
  assert.ok(result.filteredOutCount > 0);
});

test("allergy text filters matching food", () => {
  const result = generateRecommendation(
    createHousehold({ allergies: "alergi kacang" }),
  );
  assert.ok(
    result.rankedItems.every(
      (item) => item.item.id !== "kacang-merah",
    ),
  );
  assert.ok(result.filteredOutCount > 0);
});

test("incomplete household data returns clear missing fields", () => {
  const result = generateRecommendation({
    version: 1,
    profile: null,
    location: null,
    budget: null,
  });
  assert.equal(result.status, "incomplete");
  assert.ok(result.missingFields.includes("profil rumah tangga"));
  assert.ok(result.missingFields.includes("anggaran"));
});

test("empty dataset returns empty-dataset status", () => {
  const result = generateRecommendation(createHousehold(), {
    dataset: [],
  });
  assert.equal(result.status, "empty-dataset");
  assert.match(result.message, /dataset pangan kosong/i);
});

test("no combination is reported for budget below package cost", () => {
  const result = generateRecommendation(
    createHousehold({ budget: 10 }),
  );
  assert.equal(result.status, "no-combination");
  assert.equal(result.recommendations.length, 0);
});

test("changing budget changes recommendation fit", () => {
  const lower = generateRecommendation(
    createHousehold({ budget: 100000 }),
  );
  const higher = generateRecommendation(
    createHousehold({ budget: 300000 }),
  );
  assert.notEqual(
    lower.budgetFitPercentage,
    higher.budgetFitPercentage,
  );
  assert.ok(higher.budgetFitPercentage < lower.budgetFitPercentage);
});

test("scores remain finite and within 0-100", () => {
  const result = generateRecommendation(createHousehold());
  for (const item of result.rankedItems) {
    assert.ok(Number.isFinite(item.finalScore));
    assert.ok(item.finalScore >= 0 && item.finalScore <= 100);
    for (const component of Object.values(item.scoreComponents)) {
      assert.ok(Number.isFinite(component));
      assert.ok(component >= 0 && component <= 100);
    }
  }
});

test("same input, mode, and history produces deterministic output", () => {
  const data = createHousehold({ budget: 300000 });
  const history = {
    version: 1 as const,
    entries: [
      {
        foodId: "jagung",
        recommendedAt: "2026-01-01T00:00:00.000Z",
      },
    ],
  };
  const first = generateRecommendation(data, {
    mode: "variatif",
    history,
  });
  const second = generateRecommendation(data, {
    mode: "variatif",
    history,
  });
  assert.deepEqual(
    first.recommendations.map((item) => item.item.id),
    second.recommendations.map((item) => item.item.id),
  );
});

test("variatif mode produces a different combination when alternatives exist", () => {
  const data = createHousehold({ budget: 300000 });
  const ekonomis = generateRecommendation(data, {
    mode: "ekonomis",
  });
  const variatif = generateRecommendation(data, {
    mode: "variatif",
  });
  assert.notDeepEqual(
    ekonomis.recommendations.map((item) => item.item.id),
    variatif.recommendations.map((item) => item.item.id),
  );
  assert.ok(variatif.alternatives.length >= 3);
});

test("history lowers repeated-food priority in variatif mode", () => {
  const data = createHousehold({ budget: 300000 });
  const history = {
    version: 1 as const,
    entries: [
      {
        foodId: "jagung",
        recommendedAt: "2026-01-01T00:00:00.000Z",
      },
      {
        foodId: "jagung",
        recommendedAt: "2026-01-02T00:00:00.000Z",
      },
    ],
  };
  const result = generateRecommendation(data, {
    mode: "variatif",
    history,
  });
  assert.notEqual(result.recommendations[0]?.item.id, "jagung");
  assert.equal(result.historyApplied, true);
});

test("replacement alternatives preserve category and budget", () => {
  const data = createHousehold({ budget: 300000 });
  const result = generateRecommendation(data, {
    mode: "ekonomis",
  });
  const current = result.recommendations[0];
  const replacement =
    current.replacementAlternatives[0];
  assert.ok(replacement);
  const replaced = replaceRecommendationItem(
    result.recommendations,
    current.item.id,
    replacement.itemId,
    result.rankedItems,
    result.normalizedInput?.householdSize ?? 1,
    result.normalizedInput?.dailyBudget ?? 0,
  );
  assert.ok(replaced);
  assert.equal(
    replaced.find((item) => item.item.id === replacement.itemId)
      ?.item.budgetCategory,
    current.item.budgetCategory,
  );
  assert.ok(
    replaced.reduce(
      (sum, item) => sum + item.estimatedCost,
      0,
    ) <= (result.normalizedInput?.dailyBudget ?? 0),
  );
});
