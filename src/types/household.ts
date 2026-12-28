export type AgeGroup =
  | "balita"
  | "anak"
  | "remaja"
  | "dewasa"
  | "lansia";

export type ActivityLevel = "rendah" | "sedang" | "tinggi";

export type HousingStatus =
  | "milik-sendiri"
  | "sewa"
  | "keluarga"
  | "lainnya";

export type MainStaple =
  | "beras"
  | "jagung"
  | "singkong"
  | "sagu"
  | "lainnya";

export type NutritionPriority =
  | "karbohidrat"
  | "vitamin-mineral"
  | "protein-hewani"
  | "kalsium";

export type FoodPreference =
  | "sayur-buah"
  | "daging-ayam"
  | "ikan"
  | "telur"
  | "tahu-tempe"
  | "produk-lokal";

export type SpecialCondition =
  | "vegetarian"
  | "pantangan"
  | "riwayat-penyakit";

export type HouseholdGoal =
  | "hemat-pengeluaran"
  | "kebutuhan-gizi"
  | "pangan-lokal";

export type HouseholdMember = {
  id: string;
  name: string;
  ageGroup: AgeGroup;
  activityLevel: ActivityLevel;
};

export type HouseholdProfile = {
  headName: string;
  members: HouseholdMember[];
  housingStatus?: HousingStatus;
  description?: string;
  mainStaple: MainStaple;
  preferences: string;
  allergies?: string;
  specialNotes?: string;
  nutritionPriorities: NutritionPriority[];
  foodPreferences: FoodPreference[];
  specialConditions: SpecialCondition[];
  goals: HouseholdGoal[];
};

export type HouseholdLocation = {
  province: string;
  cityId: string;
  district?: string;
};

export type BudgetPeriod = "harian" | "mingguan" | "bulanan";

export type AllocationMethod = "persentase" | "nominal";

export type BudgetCategory =
  | "makanan-pokok"
  | "protein-hewani"
  | "protein-nabati"
  | "sayur-buah"
  | "bahan-tambahan";

export type BudgetAllocation = {
  category: BudgetCategory;
  percentage: number;
  nominal: number;
};

export type HouseholdBudget = {
  totalBudget: number;
  period: BudgetPeriod;
  averageExpense?: number;
  priorityCategory: BudgetCategory;
  allocationMethod: AllocationMethod;
  allocations: BudgetAllocation[];
};

export type HouseholdData = {
  version: 1;
  profile: HouseholdProfile | null;
  location: HouseholdLocation | null;
  budget: HouseholdBudget | null;
};

export type HouseholdCompleteness = {
  status: "belum-diisi" | "sebagian" | "lengkap";
  completedSections: number;
  totalSections: 3;
};