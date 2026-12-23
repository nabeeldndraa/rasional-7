import { z } from "zod";
import type {
  MealPlanData,
  PlanningData,
  ShoppingListData,
} from "@/types/planning";

export const PLANNING_STORAGE_KEY = "rasional_planning_v1";
export const PLANNING_DATA_EVENT = "rasional-planning-data-updated";

const mealEntrySchema = z.object({
  id: z.string(),
  foodId: z.string(),
  name: z.string(),
  category: z.enum([
    "makanan-pokok",
    "protein-hewani",
    "protein-nabati",
    "sayuran",
    "buah-buahan",
    "bahan-tambahan",
  ]),
  budgetCategory: z.enum([
    "makanan-pokok",
    "protein-hewani",
    "protein-nabati",
    "sayur-buah",
    "bahan-tambahan",
  ]),
  quantity: z.number().positive(),
  unit: z.string(),
  pricePerUnit: z.number().nonnegative(),
  estimatedCost: z.number().nonnegative(),
  note: z.string().optional(),
});

const mealPlanSchema = z.object({
  period: z.enum(["harian", "mingguan"]),
  activeDayIndex: z.number().int().min(0).max(6),
  days: z.array(
    z.object({
      dayIndex: z.number().int().min(0).max(6),
      label: z.string(),
      slots: z.object({
        sarapan: z.array(mealEntrySchema),
        "makan-siang": z.array(mealEntrySchema),
        "makan-malam": z.array(mealEntrySchema),
        camilan: z.array(mealEntrySchema),
      }),
    }),
  ),
  sourceFingerprint: z.string().nullable(),
  sourceUpdatedAt: z.string().nullable(),
  updatedAt: z.string(),
});

const shoppingItemSchema = z.object({
  id: z.string(),
  foodId: z.string().nullable(),
  name: z.string(),
  category: z.enum([
    "makanan-pokok",
    "protein-hewani",
    "protein-nabati",
    "sayuran",
    "buah-buahan",
    "bahan-tambahan",
    "manual",
  ]),
  quantity: z.number().positive(),
  unit: z.string(),
  pricePerUnit: z.number().nonnegative(),
  subtotal: z.number().nonnegative(),
  purchased: z.boolean(),
  note: z.string().optional(),
  isManual: z.boolean(),
});

const shoppingListSchema = z.object({
  items: z.array(shoppingItemSchema),
  sourceFingerprint: z.string().nullable(),
  sourcePlanUpdatedAt: z.string().nullable(),
  needsSync: z.boolean(),
  updatedAt: z.string(),
});

const planningDataSchema = z.object({
  version: z.literal(1),
  mealPlan: mealPlanSchema.nullable(),
  shoppingList: shoppingListSchema.nullable(),
});

export const emptyPlanningData: PlanningData = {
  version: 1,
  mealPlan: null,
  shoppingList: null,
};

export type PlanningStorageRead = {
  data: PlanningData;
  error: string | null;
};

export function readPlanningData(): PlanningStorageRead {
  if (typeof window === "undefined") {
    return { data: emptyPlanningData, error: null };
  }
  try {
    const raw = window.localStorage.getItem(PLANNING_STORAGE_KEY);
    if (!raw) {
      return { data: emptyPlanningData, error: null };
    }
    const parsed = planningDataSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) {
      return {
        data: emptyPlanningData,
        error:
          "Data rencana lokal tidak dapat dibaca dan telah diabaikan.",
      };
    }
    return { data: parsed.data, error: null };
  } catch {
    return {
      data: emptyPlanningData,
      error:
        "Data rencana lokal tidak dapat dibaca. Periksa penyimpanan browser.",
    };
  }
}

export function savePlanningSection<
  K extends keyof Omit<PlanningData, "version">,
>(
  section: K,
  value: PlanningData[K],
): PlanningData {
  if (typeof window === "undefined") {
    throw new Error("Penyimpanan rencana hanya tersedia di browser.");
  }
  const current = readPlanningData().data;
  const next: PlanningData = {
    ...current,
    [section]: value,
  };
  try {
    window.localStorage.setItem(
      PLANNING_STORAGE_KEY,
      JSON.stringify(next),
    );
    window.dispatchEvent(
      new CustomEvent(PLANNING_DATA_EVENT, { detail: next }),
    );
    return next;
  } catch {
    throw new Error("Data rencana gagal disimpan.");
  }
}

export function saveMealPlan(plan: MealPlanData): PlanningData {
  return savePlanningSection("mealPlan", plan);
}

export function saveShoppingList(
  shoppingList: ShoppingListData,
): PlanningData {
  return savePlanningSection("shoppingList", shoppingList);
}
