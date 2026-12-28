
"use client";

import Image from "next/image";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  HeartPulse,
  Lightbulb,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  Sprout,
  Star,
  Trash2,
  UsersRound,
  Wallet,
  Utensils,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  useFieldArray,
  useForm,
  useWatch,
  type Resolver,
} from "react-hook-form";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { locationProvinces } from "@/data/locations";
import { useHouseholdStorage } from "@/hooks/use-household-storage";

import {
  profileSchema,
  locationSchema,
  budgetSchema,
  type ProfileInput,
  type ProfileOutput,
  type LocationInput,
  type LocationOutput,
  type BudgetInput,
  type BudgetOutput,
} from "./schema";

const defaultMember = (index = 1) => ({
  id: `member-${crypto.randomUUID()}`,
  name: `Anggota ${index}`,
  ageGroup: "dewasa" as const,
  activityLevel: "sedang" as const,
});

const defaultProfile: ProfileInput = {
  headName: "",
  members: [defaultMember()],
  housingStatus: "",
  description: "",
  mainStaple: "beras",
  preferences: "Umum",
  allergies: "",
  specialNotes: "",
  nutritionPriorities: [],
  foodPreferences: [],
  specialConditions: [],
  goals: [],
};

const defaultLocation: LocationInput = {
  province:
    locationProvinces.find((item) => item.label === "Jawa Timur")?.id ?? "",
  cityId: "kabupaten-jember",
  district: "",
};

const budgetCategories = [
  { value: "makanan-pokok", label: "Makanan Pokok" },
  { value: "protein-hewani", label: "Protein Hewani" },
  { value: "protein-nabati", label: "Protein Nabati" },
  { value: "sayur-buah", label: "Sayur & Buah" },
  { value: "bahan-tambahan", label: "Bahan Tambahan" },
] as const;

const defaultBudget: BudgetInput = {
  totalBudget: undefined,
  period: "bulanan",
  averageExpense: undefined,
  priorityCategory: "makanan-pokok",
  allocationMethod: "persentase",
  allocations: [
    { category: "makanan-pokok", percentage: 40, nominal: 0 },
    { category: "protein-hewani", percentage: 20, nominal: 0 },
    { category: "protein-nabati", percentage: 15, nominal: 0 },
    { category: "sayur-buah", percentage: 15, nominal: 0 },
    { category: "bahan-tambahan", percentage: 10, nominal: 0 },
  ],
};

const nutritionOptions = [
  {
    value: "karbohidrat",
    label: "Karbohidrat",
    description: "Nasi, jagung, dan singkong",
    image: "/images/nutrition/karbohidrat.png",
  },
  {
    value: "vitamin-mineral",
    label: "Vitamin & Mineral",
    description: "Sayuran dan buah-buahan",
    image: "/images/nutrition/vitamin-mineral.png",
  },
  {
    value: "protein-hewani",
    label: "Protein Hewani",
    description: "Ikan, telur, ayam, dan daging",
    image: "/images/nutrition/protein-hewani.png",
  },
  {
    value: "kalsium",
    label: "Kalsium",
    description: "Susu dan produk olahannya",
    image: "/images/nutrition/kalsium.png",
  },
] as const;

const preferenceOptions = [
  { value: "sayur-buah", label: "Sayur & Buah" },
  { value: "daging-ayam", label: "Daging Ayam" },
  { value: "ikan", label: "Ikan" },
  { value: "telur", label: "Telur" },
  { value: "tahu-tempe", label: "Tahu & Tempe" },
  { value: "produk-lokal", label: "Produk Lokal" },
] as const;

const conditionOptions = [
  { value: "vegetarian", label: "Vegetarian", description: "Pola konsumsi vegetarian" },
  { value: "pantangan", label: "Pantangan Makanan", description: "Ada bahan pangan yang dihindari" },
  { value: "riwayat-penyakit", label: "Riwayat Penyakit", description: "Ada kebutuhan pangan khusus" },
] as const;

const goalOptions = [
  { value: "hemat-pengeluaran", label: "Menghemat Pengeluaran", description: "Mengoptimalkan biaya pangan", icon: Wallet },
  { value: "kebutuhan-gizi", label: "Memenuhi Kebutuhan Gizi", description: "Memperhatikan kebutuhan nutrisi", icon: ShieldCheck },
  { value: "pangan-lokal", label: "Mendukung Pangan Lokal", description: "Memprioritaskan produk lokal", icon: Sprout },
] as const;

const ageOptions = [
  { value: "balita", label: "Balita (0–5 tahun)" },
  { value: "anak", label: "Anak-anak (6–12 tahun)" },
  { value: "remaja", label: "Remaja (13–17 tahun)" },
  { value: "dewasa", label: "Dewasa (18–59 tahun)" },
  { value: "lansia", label: "Lansia (60 tahun ke atas)" },
] as const;

const activityOptions = [
  { value: "rendah", label: "Rendah" },
  { value: "sedang", label: "Sedang" },
  { value: "tinggi", label: "Tinggi" },
] as const;

const formatRupiah = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value || 0);

function SectionHeading({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof UsersRound;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand">
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <div>
        <h2 className="text-lg font-semibold text-ink">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

function SelectionCard({
  selected,
  title,
  description,
  onClick,
}: {
  selected: boolean;
  title: string;
  description?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`relative flex min-h-20 w-full items-start gap-3 rounded-2xl border p-4 text-left transition-all hover:-translate-y-0.5 ${selected
        ? "border-brand bg-brand-soft/60"
        : "border-line bg-background hover:border-brand/40"
        }`}
    >
      <span
        className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border ${selected
          ? "border-brand bg-brand text-brand-foreground"
          : "border-line bg-card"
          }`}
      >
        {selected ? <Check className="size-3" /> : null}
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-ink">{title}</span>
        {description ? (
          <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
            {description}
          </span>
        ) : null}
      </span>
    </button>
  );
}

export function HouseholdProfileForm() {
  const { data, isReady, error, saveSection } = useHouseholdStorage();
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const profileForm = useForm<ProfileInput, unknown, ProfileOutput>({
    resolver: zodResolver(profileSchema) as Resolver<
      ProfileInput,
      unknown,
      ProfileOutput
    >,
    defaultValues: defaultProfile,
  });

  const locationForm = useForm<LocationInput, unknown, LocationOutput>({
    resolver: zodResolver(locationSchema) as Resolver<
      LocationInput,
      unknown,
      LocationOutput
    >,
    defaultValues: defaultLocation,
  });

  const budgetForm = useForm<BudgetInput, unknown, BudgetOutput>({
    resolver: zodResolver(budgetSchema) as Resolver<
      BudgetInput,
      unknown,
      BudgetOutput
    >,
    defaultValues: defaultBudget,
  });

  const {
    register: registerProfile,
    control: profileControl,
    handleSubmit: submitProfile,
    reset: resetProfile,
    setValue: setProfileValue,
    formState: { errors: profileErrors },
  } = profileForm;

  const {
    register: registerLocation,
    handleSubmit: submitLocation,
    reset: resetLocation,
    setValue: setLocationValue,
    watch: watchLocation,
    formState: { errors: locationErrors },
  } = locationForm;

  const {
    register: registerBudget,
    control: budgetControl,
    handleSubmit: submitBudget,
    reset: resetBudget,
    formState: { errors: budgetErrors },
  } = budgetForm;

  const { fields, append, remove } = useFieldArray({
    control: profileControl,
    name: "members",
  });

  const { fields: allocationFields } = useFieldArray({
    control: budgetControl,
    name: "allocations",
  });

  const members = useWatch({
    control: profileControl,
    name: "members",
  });

  const nutritionPriorities =
    useWatch({ control: profileControl, name: "nutritionPriorities" }) ?? [];

  const foodPreferences =
    useWatch({ control: profileControl, name: "foodPreferences" }) ?? [];

  const specialConditions =
    useWatch({ control: profileControl, name: "specialConditions" }) ?? [];

  const goals = useWatch({ control: profileControl, name: "goals" }) ?? [];

  const selectedProvince = watchLocation("province");
  const selectedProvinceData = locationProvinces.find(
    (item) => item.id === selectedProvince,
  );

  useEffect(() => {
    if (!isReady) return;

    resetProfile(data.profile ?? defaultProfile);
    resetLocation(data.location ?? defaultLocation);
    resetBudget(data.budget ?? defaultBudget);
  }, [
    data.profile,
    data.location,
    data.budget,
    isReady,
    resetProfile,
    resetLocation,
    resetBudget,
  ]);

  function toggleSelection<T extends string>(
    field:
      | "nutritionPriorities"
      | "foodPreferences"
      | "specialConditions"
      | "goals",
    current: T[],
    value: T,
  ) {
    const next = current.includes(value)
      ? current.filter((item) => item !== value)
      : [...current, value];

    setProfileValue(field, next as never, {
      shouldDirty: true,
      shouldValidate: true,
    });

    setSaved(false);
  }

  async function saveAll() {
    setSaved(false);
    setSaveError(null);

    const values: {
      profile?: ProfileOutput;
      location?: LocationOutput;
      budget?: BudgetOutput;
    } = {};

    await Promise.all([
      submitProfile((value) => {
        values.profile = value;
      })(),
      submitLocation((value) => {
        values.location = value;
      })(),
      submitBudget((value) => {
        values.budget = value;
      })(),
    ]);

    if (!values.profile || !values.location || !values.budget) {
      setSaveError("Periksa kembali data yang belum valid.");
      return;
    }

    const profileSaved = saveSection("profile", values.profile);
    const locationSaved = saveSection("location", values.location);
    const budgetSaved = saveSection("budget", values.budget);

    if (profileSaved && locationSaved && budgetSaved) {
      setSaved(true);
      return;
    }

    setSaveError(
      "Sebagian data gagal disimpan. Periksa penyimpanan browser dan coba lagi.",
    );
  }

  function resetAll() {
    resetProfile(data.profile ?? defaultProfile);
    resetLocation(data.location ?? defaultLocation);
    resetBudget(data.budget ?? defaultBudget);
    setSaved(false);
    setSaveError(null);
  }

  const selectedBudget = budgetForm.watch("totalBudget");

  return (
    <div className="space-y-6">
      {(error || saveError) && (
        <div
          role="alert"
          className="rounded-2xl border border-destructive/25 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {saveError ?? error}
        </div>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-2">
        {/* KOLOM KIRI */}
        <div className="space-y-6">
          {/* INFORMASI DASAR */}
          <section className="rounded-3xl border border-line/80 bg-card p-5 sm:p-6 lg:p-7">
            <SectionHeading
              icon={UsersRound}
              title="Informasi Dasar"
              description="Data utama tentang rumah tangga Anda."
            />

            <div className="mt-6 space-y-5">
              <div className="space-y-2">
                <Label htmlFor="headName">Nama kepala rumah tangga</Label>
                <Input
                  id="headName"
                  placeholder="Masukkan nama kepala rumah tangga"
                  className="h-11 rounded-xl"
                  {...registerProfile("headName")}
                />
                {profileErrors.headName && (
                  <p className="text-sm text-destructive">
                    {profileErrors.headName.message}
                  </p>
                )}
              </div>

              <div className="rounded-2xl border border-line bg-background p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      Jumlah anggota rumah tangga
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Sesuaikan dengan jumlah anggota keluarga.
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      aria-label="Kurangi anggota"
                      disabled={fields.length <= 1}
                      onClick={() => {
                        remove(fields.length - 1);
                        setSaved(false);
                      }}
                      className="grid size-9 place-items-center rounded-xl border border-line bg-card text-ink transition-colors hover:border-brand disabled:opacity-40"
                    >
                      <Minus className="size-4" />
                    </button>

                    <span className="min-w-5 text-center text-lg font-bold tabular-nums text-ink">
                      {members?.length ?? 0}
                    </span>

                    <button
                      type="button"
                      aria-label="Tambah anggota"
                      onClick={() => {
                        append(defaultMember(fields.length + 1));
                        setSaved(false);
                      }}
                      className="grid size-9 place-items-center rounded-xl bg-brand text-brand-foreground transition-colors hover:bg-brand/90"
                    >
                      <Plus className="size-4" />
                    </button>
                  </div>
                </div>

                <p className="mt-3 text-xs text-muted-foreground">
                  {members?.length ?? 0} orang terdaftar
                </p>

                <details className="mt-4 border-t border-line pt-3">
                  <summary className="cursor-pointer text-sm font-semibold text-brand">
                    Atur detail anggota keluarga
                  </summary>

                  <div className="mt-4 space-y-4">
                    {fields.map((field, index) => (
                      <div
                        key={field.id}
                        className="rounded-xl border border-line bg-card p-3"
                      >
                        <div className="mb-3 flex items-center justify-between">
                          <p className="text-sm font-semibold text-ink">
                            Anggota {index + 1}
                          </p>
                          {fields.length > 1 && (
                            <button
                              type="button"
                              onClick={() => remove(index)}
                              className="text-xs font-medium text-destructive"
                            >
                              Hapus
                            </button>
                          )}
                        </div>

                        <input
                          type="hidden"
                          {...registerProfile(`members.${index}.id`)}
                        />

                        <div className="space-y-3">
                          <div className="space-y-1.5">
                            <Label htmlFor={`member-name-${index}`}>
                              Nama atau identitas
                            </Label>
                            <Input
                              id={`member-name-${index}`}
                              className="h-10 rounded-lg"
                              {...registerProfile(`members.${index}.name`)}
                            />
                            {profileErrors.members?.[index]?.name && (
                              <p className="text-xs text-destructive">
                                {profileErrors.members[index]?.name?.message}
                              </p>
                            )}
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                              <Label htmlFor={`member-age-${index}`}>
                                Kelompok usia
                              </Label>
                              <select
                                id={`member-age-${index}`}
                                className="h-10 w-full rounded-lg border border-line bg-background px-2 text-xs"
                                {...registerProfile(
                                  `members.${index}.ageGroup`,
                                )}
                              >
                                {ageOptions.map((option) => (
                                  <option
                                    key={option.value}
                                    value={option.value}
                                  >
                                    {option.label}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div className="space-y-1.5">
                              <Label htmlFor={`member-activity-${index}`}>
                                Aktivitas
                              </Label>
                              <select
                                id={`member-activity-${index}`}
                                className="h-10 w-full rounded-lg border border-line bg-background px-2 text-xs"
                                {...registerProfile(
                                  `members.${index}.activityLevel`,
                                )}
                              >
                                {activityOptions.map((option) => (
                                  <option
                                    key={option.value}
                                    value={option.value}
                                  >
                                    {option.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </details>

                {profileErrors.members?.root && (
                  <p className="mt-2 text-sm text-destructive">
                    {profileErrors.members.root.message}
                  </p>
                )}
              </div>



              <details className="rounded-xl border border-line p-4">
                <summary className="cursor-pointer text-sm font-semibold text-ink">
                  Pengaturan pembagian anggaran
                </summary>

                <div className="mt-4 space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="priorityCategory">
                      Kategori anggaran prioritas
                    </Label>
                    <select
                      id="priorityCategory"
                      className="h-10 w-full rounded-lg border border-line bg-background px-3 text-sm"
                      {...registerBudget("priorityCategory")}
                    >
                      {budgetCategories.map((category) => (
                        <option key={category.value} value={category.value}>
                          {category.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="allocationMethod">
                      Metode pembagian
                    </Label>
                    <select
                      id="allocationMethod"
                      className="h-10 w-full rounded-lg border border-line bg-background px-3 text-sm"
                      {...registerBudget("allocationMethod")}
                    >
                      <option value="persentase">Persentase (%)</option>
                      <option value="nominal">Nominal (Rp)</option>
                    </select>
                  </div>

                  {allocationFields.map((field, index) => (
                    <div
                      key={field.id}
                      className="grid grid-cols-[1fr_110px] items-center gap-3"
                    >
                      <div>
                        <input
                          type="hidden"
                          {...registerBudget(
                            `allocations.${index}.category`,
                          )}
                        />
                        <p className="text-xs font-medium text-ink">
                          {budgetCategories[index]?.label}
                        </p>
                      </div>

                      <Input
                        type="number"
                        min="0"
                        className="h-9 rounded-lg text-right text-sm"
                        {...registerBudget(
                          budgetForm.watch("allocationMethod") === "persentase"
                            ? `allocations.${index}.percentage`
                            : `allocations.${index}.nominal`,
                        )}
                      />
                    </div>
                  ))}

                  {budgetErrors.allocations && (
                    <p className="text-xs text-destructive">
                      {budgetErrors.allocations.message}
                    </p>
                  )}
                </div>
              </details>
            </div>
          </section>

          {/* PREFERENSI KONSUMSI */}
          <section className="rounded-3xl border border-line/80 bg-card p-5 sm:p-6 lg:col-span-2 lg:p-7">
            <SectionHeading
              icon={Star}
              title="Preferensi Konsumsi"
              description="Pilih preferensi makanan keluarga."
            />

            <div className="mt-6 flex flex-wrap gap-2">
              {preferenceOptions.map((option) => {
                const selected = foodPreferences.includes(option.value);

                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      toggleSelection(
                        "foodPreferences",
                        foodPreferences,
                        option.value,
                      )
                    }
                    className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-all hover:-translate-y-0.5 ${selected
                      ? "border-brand bg-brand-soft text-brand"
                      : "border-line bg-background text-ink hover:border-brand/40"
                      }`}
                  >
                    {selected && <Check className="size-3.5" />}
                    {option.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 space-y-2">
              <Label htmlFor="mainStaple">Makanan pokok utama</Label>
              <select
                id="mainStaple"
                className="h-11 w-full rounded-xl border border-line bg-background px-3 text-sm"
                {...registerProfile("mainStaple")}
              >
                <option value="beras">Beras</option>
                <option value="jagung">Jagung</option>
                <option value="singkong">Singkong</option>
                <option value="sagu">Sagu</option>
                <option value="lainnya">Lainnya</option>
              </select>
            </div>

            <div className="mt-4 space-y-2">
              <Label htmlFor="preferences">Preferensi pangan lainnya</Label>
              <Input
                id="preferences"
                placeholder="Contoh: rendah minyak, tidak terlalu pedas"
                className="h-11 rounded-xl"
                {...registerProfile("preferences")}
              />
              {profileErrors.preferences && (
                <p className="text-sm text-destructive">
                  {profileErrors.preferences.message}
                </p>
              )}
            </div>
          </section>

          {/* KONDISI KHUSUS */}
          <section className="rounded-3xl border border-line/80 bg-card p-5 sm:p-6 lg:col-span-2 lg:p-7">
            <SectionHeading
              icon={ShieldCheck}
              title="Kondisi Khusus"
              description="Informasi tambahan (opsional)."
            />

            <div className="mt-6 space-y-3">
              {conditionOptions.map((option) => (
                <SelectionCard
                  key={option.value}
                  title={option.label}
                  description={option.description}
                  selected={specialConditions.includes(option.value)}
                  onClick={() =>
                    toggleSelection(
                      "specialConditions",
                      specialConditions,
                      option.value,
                    )
                  }
                />
              ))}
            </div>

            <div className="mt-5 space-y-2">
              <Label htmlFor="allergies">Pantangan atau alergi</Label>
              <Input
                id="allergies"
                placeholder="Contoh: alergi kacang"
                className="h-11 rounded-xl"
                {...registerProfile("allergies")}
              />
              {profileErrors.allergies && (
                <p className="text-sm text-destructive">
                  {profileErrors.allergies.message}
                </p>
              )}
            </div>

            <div className="mt-4 space-y-2">
              <Label htmlFor="specialNotes">Catatan kebutuhan khusus</Label>
              <textarea
                id="specialNotes"
                rows={3}
                placeholder="Tambahkan informasi jika diperlukan."
                className="w-full resize-none rounded-xl border border-line bg-background px-4 py-3 text-sm outline-none focus:border-brand focus:ring-3 focus:ring-brand/15"
                {...registerProfile("specialNotes")}
              />
            </div>
          </section>

        </div>

        {/* KOLOM KANAN */}
        <div className="flex min-w-0 flex-col gap-5">
          {/* LOKASI & ANGGARAN */}
          <section className="rounded-3xl border border-line/80 bg-card p-5 sm:p-6 lg:p-7">
            <SectionHeading
              icon={MapPin}
              title="Lokasi & Anggaran"
              description="Atur wilayah dan kemampuan anggaran pangan rumah tangga."
            />

            <div className="mt-6 space-y-5">
              {/* ANGGARAN PANGAN */}
              <div className="space-y-2">
                <Label htmlFor="totalBudget">Anggaran pangan</Label>
                <Input
                  id="totalBudget"
                  type="number"
                  min="1"
                  placeholder="Contoh: 500000"
                  className="h-11 rounded-xl"
                  {...registerBudget("totalBudget")}
                />
                {budgetErrors.totalBudget && (
                  <p className="text-sm text-destructive">
                    {budgetErrors.totalBudget.message}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  {selectedBudget
                    ? `Anggaran: ${formatRupiah(Number(selectedBudget))}`
                    : "Masukkan total anggaran pangan rumah tangga."}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="period">Periode anggaran</Label>
                  <select
                    id="period"
                    className="h-11 w-full rounded-xl border border-line bg-background px-3 text-sm"
                    {...registerBudget("period")}
                  >
                    <option value="harian">Harian</option>
                    <option value="mingguan">Mingguan</option>
                    <option value="bulanan">Bulanan</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="averageExpense">Pengeluaran rata-rata</Label>
                  <Input
                    id="averageExpense"
                    type="number"
                    min="0"
                    placeholder="Opsional"
                    className="h-11 rounded-xl"
                    {...registerBudget("averageExpense")}
                  />
                </div>
              </div>

              <div className="border-t border-line pt-5">
                <p className="mb-4 text-sm font-semibold text-ink">
                  Lokasi Rumah Tangga
                </p>

                <div className="space-y-2">
                  <Label htmlFor="province">Provinsi</Label>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-brand" />
                    <select
                      id="province"
                      className="h-11 w-full rounded-xl border border-line bg-background pl-10 pr-3 text-sm"
                      {...registerLocation("province", {
                        onChange: () => {
                          setLocationValue("cityId", "", {
                            shouldValidate: true,
                          });
                        },
                      })}
                    >
                      <option value="">Pilih provinsi</option>
                      {locationProvinces.map((province) => (
                        <option key={province.id} value={province.id}>
                          {province.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  {locationErrors.province && (
                    <p className="text-sm text-destructive">
                      {locationErrors.province.message}
                    </p>
                  )}
                </div>

                <div className="mt-4 space-y-2">
                  <Label htmlFor="cityId">Kabupaten/Kota</Label>
                  <select
                    id="cityId"
                    disabled={!selectedProvinceData}
                    className="h-11 w-full rounded-xl border border-line bg-background px-3 text-sm disabled:opacity-50"
                    {...registerLocation("cityId")}
                  >
                    <option value="">Pilih kabupaten/kota</option>
                    {selectedProvinceData?.cities.map((city) => (
                      <option key={city.id} value={city.id}>
                        {city.label}
                      </option>
                    ))}
                  </select>
                  {locationErrors.cityId && (
                    <p className="text-sm text-destructive">
                      {locationErrors.cityId.message}
                    </p>
                  )}
                </div>

                <div className="mt-4 space-y-2">
                  <Label htmlFor="district">Kecamatan (opsional)</Label>
                  <Input
                    id="district"
                    placeholder="Masukkan kecamatan"
                    className="h-11 rounded-xl"
                    {...registerLocation("district")}
                  />
                </div>
              </div>

              {/* PENGATURAN PEMBAGIAN ANGGARAN */}
              <details className="rounded-xl border border-line p-4">
                <summary className="cursor-pointer text-sm font-semibold text-ink">
                  Pengaturan pembagian anggaran
                </summary>

                <div className="mt-4 space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="priorityCategory">
                      Kategori anggaran prioritas
                    </Label>
                    <select
                      id="priorityCategory"
                      className="h-10 w-full rounded-lg border border-line bg-background px-3 text-sm"
                      {...registerBudget("priorityCategory")}
                    >
                      {budgetCategories.map((category) => (
                        <option key={category.value} value={category.value}>
                          {category.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="allocationMethod">
                      Metode pembagian
                    </Label>
                    <select
                      id="allocationMethod"
                      className="h-10 w-full rounded-lg border border-line bg-background px-3 text-sm"
                      {...registerBudget("allocationMethod")}
                    >
                      <option value="persentase">Persentase (%)</option>
                      <option value="nominal">Nominal (Rp)</option>
                    </select>
                  </div>

                  {allocationFields.map((field, index) => (
                    <div
                      key={field.id}
                      className="grid grid-cols-[1fr_110px] items-center gap-3"
                    >
                      <div>
                        <input
                          type="hidden"
                          {...registerBudget(`allocations.${index}.category`)}
                        />
                        <p className="text-xs font-medium text-ink">
                          {budgetCategories[index]?.label}
                        </p>
                      </div>

                      <Input
                        type="number"
                        min="0"
                        className="h-9 rounded-lg text-right text-sm"
                        {...registerBudget(
                          budgetForm.watch("allocationMethod") === "persentase"
                            ? `allocations.${index}.percentage`
                            : `allocations.${index}.nominal`,
                        )}
                      />
                    </div>
                  ))}

                  {budgetErrors.allocations && (
                    <p className="text-xs text-destructive">
                      {budgetErrors.allocations.message}
                    </p>
                  )}
                </div>
              </details>
            </div>
          </section>


          {/* KEBUTUHAN GIZI */}
          <section className="rounded-3xl border border-line/80 bg-card p-5 sm:p-6 lg:col-span-2 lg:p-7">
            <SectionHeading
              icon={HeartPulse}
              title="Kebutuhan Gizi"
              description="Pilih prioritas kebutuhan gizi rumah tangga Anda."
            />

            <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {nutritionOptions.map((option) => {
                const selected = nutritionPriorities.includes(option.value);

                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      toggleSelection(
                        "nutritionPriorities",
                        nutritionPriorities,
                        option.value,
                      )
                    }
                    className={`group relative overflow-hidden rounded-2xl border text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-md ${selected
                      ? "border-brand bg-brand-soft/50 shadow-sm"
                      : "border-line bg-background hover:border-brand/50"
                      }`}
                  >
                    {/* Gambar bahan pangan */}
                    <div className="relative flex h-32 items-center justify-center overflow-hidden bg-brand-soft/20 p-3 sm:h-40">
                      <Image
                        src={option.image}
                        alt={option.label}
                        width={240}
                        height={160}
                        className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-110"
                      />
                    </div>

                    {/* Informasi kategori */}
                    <div className="relative p-3 sm:p-4">
                      <h3 className="text-sm font-semibold text-ink">
                        {option.label}
                      </h3>

                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {option.description}
                      </p>
                    </div>

                    {/* Indikator pilihan */}
                    <span
                      className={`absolute right-2 top-2 grid size-6 place-items-center rounded-full transition-all ${selected
                        ? "bg-brand text-brand-foreground"
                        : "border border-line bg-card/90 text-transparent"
                        }`}
                    >
                      <Check className="size-3.5" />
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="mt-4 text-xs text-muted-foreground">
              Anda dapat memilih lebih dari satu prioritas kebutuhan gizi.
            </p>
          </section>

          {/* TUJUAN PENGGUNAAN */}
          <section className="rounded-3xl border border-line/80 bg-card p-5 sm:col-span-2 sm:p-7">
            <SectionHeading
              icon={Lightbulb}
              title="Tujuan Penggunaan"
              description="Apa yang ingin Anda capai dengan RASIONAL 7.0?"
            />

            <div className="mt-6 grid gap-3 md:grid-cols-3">
              {goalOptions.map((option) => {
                const Icon = option.icon;

                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={goals.includes(option.value)}
                    onClick={() =>
                      toggleSelection("goals", goals, option.value)
                    }
                    className={`relative flex min-h-28 items-start gap-3 rounded-2xl border p-4 text-left transition-all hover:-translate-y-0.5 ${goals.includes(option.value)
                      ? "border-brand bg-brand-soft/60"
                      : "border-line bg-background hover:border-brand/40"
                      }`}
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
                      <Icon className="size-5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-ink">
                        {option.label}
                      </span>
                      <span className="mt-1 block text-xs text-muted-foreground">
                        {option.description}
                      </span>
                    </span>
                    {goals.includes(option.value) && (
                      <CheckCircle2 className="absolute right-3 top-3 size-4 text-brand" />
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      <div className="flex flex-col gap-4 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-relaxed text-muted-foreground">
          Data profil, lokasi, dan anggaran disimpan secara lokal pada browser
          perangkat ini.
        </p>

        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          <button
            type="button"
            onClick={resetAll}
            disabled={!isReady}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line bg-card px-5 text-sm font-semibold text-ink transition-colors hover:bg-muted disabled:opacity-50"
          >
            <RotateCcw className="size-4" />
            Reset
          </button>

          <button
            type="button"
            onClick={saveAll}
            disabled={!isReady}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-6 text-sm font-semibold text-brand-foreground transition-all hover:-translate-y-0.5 hover:bg-brand/90 disabled:pointer-events-none disabled:opacity-60"
          >
            {saved ? (
              <>
                <CheckCircle2 className="size-4" />
                Data tersimpan
              </>
            ) : (
              <>
                Lanjutkan
                <ArrowRight className="size-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}