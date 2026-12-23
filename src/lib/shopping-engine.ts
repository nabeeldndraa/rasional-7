import type {
  MealPlanData,
  ShoppingListData,
  ShoppingListItem,
} from "@/types/planning";

function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}

function aggregatePlan(
  plan: MealPlanData,
): ShoppingListItem[] {
  const map = new Map<string, ShoppingListItem>();
  const slots = [
    "sarapan",
    "makan-siang",
    "makan-malam",
    "camilan",
  ] as const;

  plan.days.forEach((day) => {
    slots.forEach((slot) => {
      day.slots[slot].forEach((entry) => {
        const existing = map.get(entry.foodId);
        if (existing) {
          existing.quantity = roundCurrency(
            existing.quantity + entry.quantity,
          );
          existing.subtotal = roundCurrency(
            existing.quantity * existing.pricePerUnit,
          );
        } else {
          map.set(entry.foodId, {
            id: `shop-${entry.foodId}`,
            foodId: entry.foodId,
            name: entry.name,
            category: entry.category,
            quantity: entry.quantity,
            unit: entry.unit,
            pricePerUnit: entry.pricePerUnit,
            subtotal: roundCurrency(
              entry.quantity * entry.pricePerUnit,
            ),
            purchased: false,
            isManual: false,
          });
        }
      });
    });
  });

  return [...map.values()];
}

export function buildShoppingList(
  plan: MealPlanData,
  existing?: ShoppingListData | null,
): ShoppingListData {
  const aggregated = aggregatePlan(plan);
  const existingByFood = new Map(
    (existing?.items ?? [])
      .filter((item) => item.foodId)
      .map((item) => [item.foodId as string, item]),
  );
  const manualItems = (existing?.items ?? []).filter(
    (item) => item.isManual,
  );
  const items = [
    ...aggregated.map((item) => {
      const previous = existingByFood.get(item.foodId ?? "");
      return previous
        ? {
            ...item,
            purchased: previous.purchased,
            note: previous.note,
          }
        : item;
    }),
    ...manualItems,
  ];

  return {
    items,
    sourceFingerprint: plan.sourceFingerprint,
    sourcePlanUpdatedAt: plan.updatedAt,
    needsSync: false,
    updatedAt: new Date().toISOString(),
  };
}

export function markShoppingNeedsSync(
  shoppingList: ShoppingListData,
): ShoppingListData {
  return {
    ...shoppingList,
    needsSync: true,
    updatedAt: new Date().toISOString(),
  };
}

export function syncShoppingList(
  plan: MealPlanData,
  shoppingList: ShoppingListData,
): ShoppingListData {
  const synced = buildShoppingList(plan, shoppingList);
  return {
    ...synced,
    sourcePlanUpdatedAt: plan.updatedAt,
    needsSync: false,
  };
}

export function updateShoppingItem(
  shoppingList: ShoppingListData,
  itemId: string,
  updates: Partial<
    Pick<
      ShoppingListItem,
      "quantity" | "pricePerUnit" | "note" | "purchased"
    >
  >,
): ShoppingListData {
  const items = shoppingList.items.map((item) =>
    item.id === itemId
      ? {
          ...item,
          ...updates,
          quantity: updates.quantity ?? item.quantity,
          pricePerUnit:
            updates.pricePerUnit ?? item.pricePerUnit,
          subtotal: roundCurrency(
            (updates.quantity ?? item.quantity) *
              (updates.pricePerUnit ?? item.pricePerUnit),
          ),
        }
      : item,
  );
  return {
    ...shoppingList,
    items,
    updatedAt: new Date().toISOString(),
  };
}

export function removeShoppingItem(
  shoppingList: ShoppingListData,
  itemId: string,
): ShoppingListData {
  return {
    ...shoppingList,
    items: shoppingList.items.filter(
      (item) => item.id !== itemId,
    ),
    updatedAt: new Date().toISOString(),
  };
}

export function addManualShoppingItem(
  shoppingList: ShoppingListData,
  item: Omit<
    ShoppingListItem,
    "id" | "foodId" | "subtotal" | "isManual"
  >,
): ShoppingListData {
  const newItem: ShoppingListItem = {
    ...item,
    id: `manual-${crypto.randomUUID()}`,
    foodId: null,
    subtotal: roundCurrency(
      item.quantity * item.pricePerUnit,
    ),
    isManual: true,
  };
  return {
    ...shoppingList,
    items: [...shoppingList.items, newItem],
    updatedAt: new Date().toISOString(),
  };
}

export function getShoppingSummary(shoppingList: ShoppingListData) {
  const totalItems = shoppingList.items.length;
  const purchasedItems = shoppingList.items.filter(
    (item) => item.purchased,
  ).length;
  const totalCost = shoppingList.items.reduce(
    (sum, item) => sum + item.subtotal,
    0,
  );
  const purchasedCost = shoppingList.items
    .filter((item) => item.purchased)
    .reduce((sum, item) => sum + item.subtotal, 0);
  const remainingCost = totalCost - purchasedCost;
  const progress =
    totalItems > 0 ? (purchasedItems / totalItems) * 100 : 0;
  return {
    totalItems,
    purchasedItems,
    totalCost,
    purchasedCost,
    remainingCost,
    progress,
  };
}
