import { z } from "zod";
import { locationProvinces } from "@/data/locations";

export const ageGroupSchema = z.enum([
  "balita",
  "anak",
  "remaja",
  "dewasa",
  "lansia",
]);

export const activityLevelSchema = z.enum(["rendah", "sedang", "tinggi"]);

export const memberSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(2, "Nama atau identitas minimal 2 karakter."),
  ageGroup: ageGroupSchema,
  activityLevel: activityLevelSchema,
});

export const nutritionPrioritySchema = z.enum([
  "karbohidrat",
  "vitamin-mineral",
  "protein-hewani",
  "kalsium",
]);

export const foodPreferenceSchema = z.enum([
  "sayur-buah",
  "daging-ayam",
  "ikan",
  "telur",
  "tahu-tempe",
  "produk-lokal",
]);

export const specialConditionSchema = z.enum([
  "vegetarian",
  "pantangan",
  "riwayat-penyakit",
]);

export const householdGoalSchema = z.enum([
  "hemat-pengeluaran",
  "kebutuhan-gizi",
  "pangan-lokal",
]);

export const profileSchema = z.object({
  headName: z.string().trim().min(2, "Nama kepala rumah tangga wajib diisi."),
  members: z
    .array(memberSchema)
    .min(1, "Minimal satu anggota rumah tangga perlu ditambahkan."),
  housingStatus: z
    .enum(["milik-sendiri", "sewa", "keluarga", "lainnya", ""])
    .optional()
    .transform((value) => value || undefined),
  description: z.string().trim().max(500).optional(),
  mainStaple: z.enum(["beras", "jagung", "singkong", "sagu", "lainnya"]),
  preferences: z
    .string()
    .trim()
    .min(2, "Tuliskan preferensi pangan utama."),
  allergies: z.string().trim().max(300).optional(),
  specialNotes: z.string().trim().max(500).optional(),

  // Data tambahan untuk profil rumah tangga versi baru.
  // Default [] menjaga data lama tetap bisa dibaca.
  nutritionPriorities: z.array(nutritionPrioritySchema).default([]),
  foodPreferences: z.array(foodPreferenceSchema).default([]),
  specialConditions: z.array(specialConditionSchema).default([]),
  goals: z.array(householdGoalSchema).default([]),
});

export const locationSchema = z
  .object({
    province: z.string().min(1, "Provinsi wajib dipilih."),
    cityId: z.string().min(1, "Kabupaten/Kota wajib dipilih."),
    district: z.string().trim().max(120).optional(),
  })
  .superRefine((value, context) => {
    const province = locationProvinces.find(
      (item) => item.id === value.province,
    );
    if (!province) {
      context.addIssue({
        code: "custom",
        path: ["province"],
        message: "Provinsi belum tersedia dalam dataset lokal.",
      });
      return;
    }

    if (!province.cities.some((city) => city.id === value.cityId)) {
      context.addIssue({
        code: "custom",
        path: ["cityId"],
        message: "Kabupaten/Kota tidak sesuai dengan provinsi.",
      });
    }
  });

export const budgetCategorySchema = z.enum([
  "makanan-pokok",
  "protein-hewani",
  "protein-nabati",
  "sayur-buah",
  "bahan-tambahan",
]);

export const budgetAllocationSchema = z.object({
  category: budgetCategorySchema,
  percentage: z.coerce.number().min(0).max(100),
  nominal: z.coerce.number().min(0),
});

export const budgetSchema = z
  .object({
    totalBudget: z.preprocess(
      (value) => (value === "" ? Number.NaN : Number(value)),
      z.number().positive("Total anggaran harus lebih dari nol."),
    ),
    period: z.enum(["harian", "mingguan", "bulanan"]),
    averageExpense: z.preprocess(
      (value) =>
        value === "" || value === undefined ? undefined : Number(value),
      z.number().nonnegative().optional(),
    ),
    priorityCategory: budgetCategorySchema,
    allocationMethod: z.enum(["persentase", "nominal"]),
    allocations: z
      .array(budgetAllocationSchema)
      .length(5, "Kelima kategori alokasi wajib tersedia."),
  })
  .superRefine((value, context) => {
    if (value.allocationMethod === "persentase") {
      const total = value.allocations.reduce(
        (sum, allocation) => sum + allocation.percentage,
        0,
      );
      if (Math.abs(total - 100) > 0.01) {
        context.addIssue({
          code: "custom",
          path: ["allocations"],
          message:
            "Total persentase alokasi harus tepat 100% saat menggunakan metode persentase.",
        });
      }
    } else {
      const total = value.allocations.reduce(
        (sum, allocation) => sum + allocation.nominal,
        0,
      );
      if (total > value.totalBudget) {
        context.addIssue({
          code: "custom",
          path: ["allocations"],
          message:
            "Total nominal alokasi tidak boleh melebihi total anggaran.",
        });
      }
    }
  });

export type ProfileInput = z.input<typeof profileSchema>;
export type ProfileOutput = z.output<typeof profileSchema>;
export type LocationInput = z.input<typeof locationSchema>;
export type LocationOutput = z.output<typeof locationSchema>;
export type BudgetInput = z.input<typeof budgetSchema>;
export type BudgetOutput = z.output<typeof budgetSchema>;
