import type {
  MealPlanData,
  MealPlanDay,
  MealPlanEntry,
  MealSlot,
  PlanningPeriod,
  PlannerRecommendationSource,
} from "@/types/planning";
import type { RecommendationItem } from "@/types/recommendation";

export const mealSlotLabels: Record<MealSlot, string> = {
  sarapan: "Sarapan",
  "makan-siang": "Makan siang",
  "makan-malam": "Makan malam",
  camilan: "Camilan",
};

export const mealSlots: MealSlot[] = [
  "sarapan",
  "makan-siang",
  "makan-malam",
  "camilan",
];

const dayLabels = [
  "Hari 1",
  "Hari 2",
  "Hari 3",
  "Hari 4",
  "Hari 5",
  "Hari 6",
  "Hari 7",
] as const;

function emptySlots(): Record<MealSlot, MealPlanEntry[]> {
  return {
    sarapan: [],
    "makan-siang": [],
    "makan-malam": [],
    camilan: [],
  };
}

export function createEmptyMealPlan(
  period: PlanningPeriod,
  source?: PlannerRecommendationSource,
): MealPlanData {
  const dayCount = period === "mingguan" ? 7 : 1;
  return {
    period,
    activeDayIndex: 0,
    days: Array.from({ length: dayCount }, (_, dayIndex) => ({
      dayIndex,
      label: dayLabels[dayIndex],
      slots: emptySlots(),
    })),
    sourceFingerprint: source?.fingerprint ?? null,
    sourceUpdatedAt: source ? new Date().toISOString() : null,
    updatedAt: new Date().toISOString(),
  };
}


export function createMealEntryFromRecommendation(
  recommendation: RecommendationItem,
  quantity: number,
): MealPlanEntry {
  const safeQuantity = Math.max(1, Math.round(quantity));

  return {
    id: `meal-${recommendation.item.id}-${crypto.randomUUID()}`,
    foodId: recommendation.item.id,
    name: recommendation.item.name,
    category: recommendation.item.category,
    budgetCategory: recommendation.item.budgetCategory,
    quantity: safeQuantity,
    unit: recommendation.item.unit,
    pricePerUnit: recommendation.item.estimatedPricePerUnit,
    estimatedCost:
      recommendation.item.estimatedPricePerUnit * safeQuantity,
  };
}




export function createAutomaticMealPlan(
  period: PlanningPeriod,
  source: PlannerRecommendationSource,
): MealPlanData {
  const plan = createEmptyMealPlan(period, source);
  const recommendations = source.recommendations;

  if (recommendations.length === 0) return plan;

  const dayCount = period === "mingguan" ? 7 : 1;

  const staples = recommendations.filter(
    ({ item }) => item.category === "makanan-pokok",
  );

  const animalProteins = recommendations.filter(
    ({ item }) => item.category === "protein-hewani",
  );

  const plantProteins = recommendations.filter(
    ({ item }) => item.category === "protein-nabati",
  );

  const vegetables = recommendations.filter(
    ({ item }) => item.category === "sayuran",
  );

  const fruits = recommendations.filter(
    ({ item }) => item.category === "buah-buahan",
  );

  function selectFood<T>(
    items: T[],
    dayIndex: number,
    offset = 0,
  ): T | undefined {
    if (items.length === 0) return undefined;
    return items[(dayIndex + offset) % items.length];
  }

  function addFood(
    day: MealPlanDay,
    slot: MealSlot,
    recommendation: RecommendationItem,
    divisor: number,
  ) {
    const quantity = recommendation.quantity / divisor;

    day.slots[slot].push(
      createMealEntryFromRecommendation(
        recommendation,
        quantity,
      ),
    );
  }

  plan.days.forEach((day, dayIndex) => {
    const staple = selectFood(staples, dayIndex);
    const animalProtein = selectFood(animalProteins, dayIndex);
    const plantProtein = selectFood(plantProteins, dayIndex);
    const vegetable = selectFood(vegetables, dayIndex);
    const fruit = selectFood(fruits, dayIndex);

    // SARAPAN: makanan pokok + protein nabati.
    if (staple) {
      addFood(day, "sarapan", staple, dayCount * 3);
    }

    if (plantProtein) {
      addFood(day, "sarapan", plantProtein, dayCount * 2);
    } else if (animalProtein) {
      addFood(day, "sarapan", animalProtein, dayCount * 2);
    }

    // MAKAN SIANG: makanan pokok + protein hewani + sayuran.
    if (staple) {
      addFood(day, "makan-siang", staple, dayCount * 3);
    }

    if (animalProtein) {
      addFood(day, "makan-siang", animalProtein, dayCount);
    }

    if (vegetable) {
      addFood(day, "makan-siang", vegetable, dayCount * 2);
    }

    // MAKAN MALAM: makanan pokok + protein nabati + sayuran.
    if (staple) {
      addFood(day, "makan-malam", staple, dayCount * 3);
    }

    if (plantProtein) {
      addFood(day, "makan-malam", plantProtein, dayCount * 2);
    } else if (animalProteins.length > 1) {
      const alternativeProtein = selectFood(
        animalProteins,
        dayIndex,
        1,
      );

      if (alternativeProtein) {
        addFood(
          day,
          "makan-malam",
          alternativeProtein,
          dayCount,
        );
      }
    }

    if (vegetable) {
      addFood(day, "makan-malam", vegetable, dayCount * 2);
    }

    // CAMILAN: buah-buahan.
    if (fruit) {
      addFood(day, "camilan", fruit, dayCount);
    }
  });

  plan.updatedAt = new Date().toISOString();

  return plan;
}



export function addMealEntry(
  plan: MealPlanData,
  dayIndex: number,
  slot: MealSlot,
  entry: MealPlanEntry,
): MealPlanData {
  const days = plan.days.map((day) =>
    day.dayIndex === dayIndex
      ? {
        ...day,
        slots: {
          ...day.slots,
          [slot]: [...day.slots[slot], entry],
        },
      }
      : day,
  );
  return { ...plan, days, updatedAt: new Date().toISOString() };
}

export function removeMealEntry(
  plan: MealPlanData,
  dayIndex: number,
  slot: MealSlot,
  entryId: string,
): MealPlanData {
  const days = plan.days.map((day) =>
    day.dayIndex === dayIndex
      ? {
        ...day,
        slots: {
          ...day.slots,
          [slot]: day.slots[slot].filter(
            (entry) => entry.id !== entryId,
          ),
        },
      }
      : day,
  );
  return { ...plan, days, updatedAt: new Date().toISOString() };
}

export function updateMealEntry(
  plan: MealPlanData,
  dayIndex: number,
  slot: MealSlot,
  entryId: string,
  updates: Partial<Pick<MealPlanEntry, "quantity" | "note">>,
): MealPlanData {
  const days = plan.days.map((day) =>
    day.dayIndex === dayIndex
      ? {
        ...day,
        slots: {
          ...day.slots,
          [slot]: day.slots[slot].map((entry) =>
            entry.id === entryId
              ? {
                ...entry,
                ...updates,
                quantity:
                  updates.quantity ??
                  entry.quantity,
                estimatedCost:
                  entry.pricePerUnit *
                  (updates.quantity ?? entry.quantity),
              }
              : entry,
          ),
        },
      }
      : day,
  );
  return { ...plan, days, updatedAt: new Date().toISOString() };
}

export function replaceMealEntry(
  plan: MealPlanData,
  dayIndex: number,
  slot: MealSlot,
  entryId: string,
  recommendation: RecommendationItem,
): MealPlanData {
  const replacement = createMealEntryFromRecommendation(
    recommendation,
    recommendation.quantity,
  );
  const days = plan.days.map((day) =>
    day.dayIndex === dayIndex
      ? {
        ...day,
        slots: {
          ...day.slots,
          [slot]: day.slots[slot].map((entry) =>
            entry.id === entryId
              ? { ...replacement, id: entry.id }
              : entry,
          ),
        },
      }
      : day,
  );
  return { ...plan, days, updatedAt: new Date().toISOString() };
}

export function copyPlanDay(
  plan: MealPlanData,
  sourceDayIndex: number,
  targetDayIndex: number,
): MealPlanData {
  const sourceDay = plan.days.find(
    (day) => day.dayIndex === sourceDayIndex,
  );
  if (!sourceDay) return plan;
  const clonedSlots = mealSlots.reduce(
    (slots, slot) => {
      slots[slot] = sourceDay.slots[slot].map((entry) => ({
        ...entry,
        id: `meal-${entry.foodId}-${crypto.randomUUID()}`,
      }));
      return slots;
    },
    {} as Record<MealSlot, MealPlanEntry[]>,
  );
  const days = plan.days.map((day) =>
    day.dayIndex === targetDayIndex
      ? { ...day, slots: clonedSlots }
      : day,
  );
  return { ...plan, days, updatedAt: new Date().toISOString() };
}

export function clearMealPlan(plan: MealPlanData): MealPlanData {
  return {
    ...plan,
    days: plan.days.map((day) => ({
      ...day,
      slots: emptySlots(),
    })),
    updatedAt: new Date().toISOString(),
  };
}

export function getMealPlanTotal(plan: MealPlanData): number {
  return plan.days.reduce(
    (sum, day) =>
      sum +
      mealSlots.reduce(
        (slotSum, slot) =>
          slotSum +
          day.slots[slot].reduce(
            (entrySum, entry) => entrySum + entry.estimatedCost,
            0,
          ),
        0,
      ),
    0,
  )
}

export function getMealPlanSourceStale(
  plan: MealPlanData,
  currentFingerprint: string,
): boolean {
  return (
    plan.sourceFingerprint !== null &&
    plan.sourceFingerprint !== currentFingerprint
  );
}

export function getDayByIndex(
  plan: MealPlanData,
  dayIndex: number,
): MealPlanDay | undefined {
  return plan.days.find((day) => day.dayIndex === dayIndex);
}
