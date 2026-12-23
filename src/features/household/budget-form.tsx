"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  CheckCircle2,
  CircleDollarSign,
  PieChart,
  Save,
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
import { useHouseholdStorage } from "@/hooks/use-household-storage";
import {
  budgetSchema,
  type BudgetInput,
  type BudgetOutput,
} from "./schema";

const categoryLabels = {
  "makanan-pokok": "Makanan pokok",
  "protein-hewani": "Protein hewani",
  "protein-nabati": "Protein nabati",
  "sayur-buah": "Sayur dan buah",
  "bahan-tambahan": "Bahan pangan tambahan",
} as const;

const defaultValues: BudgetInput = {
  totalBudget: undefined,
  period: "bulanan",
  averageExpense: undefined,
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
};

const currencyFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export function HouseholdBudgetForm() {
  const { data, isReady, error, saveSection } = useHouseholdStorage();
  const [saved, setSaved] = useState(false);
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BudgetInput, unknown, BudgetOutput>({
    resolver: zodResolver(budgetSchema) as Resolver<
      BudgetInput,
      unknown,
      BudgetOutput
    >,
    defaultValues,
  });
  const { fields } = useFieldArray({ control, name: "allocations" });
  const totalBudget = useWatch({ control, name: "totalBudget" });
  const allocationMethod = useWatch({
    control,
    name: "allocationMethod",
  });
  const allocations = useWatch({ control, name: "allocations" });

  useEffect(() => {
    if (!isReady) return;
    reset(data.budget ?? defaultValues);
  }, [data.budget, isReady, reset]);

  const numericBudget =
    typeof totalBudget === "number" && totalBudget > 0 ? totalBudget : 0;
  const percentageTotal = (allocations ?? []).reduce(
    (sum, allocation) => sum + (Number(allocation.percentage) || 0),
    0,
  );
  const nominalTotal = (allocations ?? []).reduce(
    (sum, allocation) => sum + (Number(allocation.nominal) || 0),
    0,
  );

  function onSubmit(values: BudgetOutput) {
    setSaved(false);
    const ok = saveSection("budget", values);
    if (ok) setSaved(true);
  }

  return (
    <form
      className="space-y-8"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      {error ? (
        <div
          role="alert"
          className="rounded-2xl border border-destructive/25 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {error}
        </div>
      ) : null}

      <section className="rounded-3xl border border-line/80 bg-card p-5 sm:p-7">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-2xl bg-brand-soft text-brand">
            <CircleDollarSign aria-hidden="true" className="size-5" />
          </span>
          <div>
            <h2 className="text-xl font-semibold text-ink">
              Anggaran konsumsi pangan
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Tentukan batas anggaran dan periode pengelolaan.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="totalBudget">Total anggaran konsumsi pangan</Label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground">
                Rp
              </span>
              <Input
                id="totalBudget"
                type="number"
                min={1}
                step={1000}
                placeholder="2500000"
                className="h-12 rounded-xl pl-11"
                {...register("totalBudget")}
              />
            </div>
            {errors.totalBudget ? (
              <p className="text-sm text-destructive">
                {errors.totalBudget.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="period">Periode anggaran</Label>
            <select
              id="period"
              className="h-12 w-full rounded-xl border border-line bg-background px-4 text-sm text-ink outline-none focus:border-brand focus:ring-3 focus:ring-brand/15"
              {...register("period")}
            >
              <option value="harian">Harian</option>
              <option value="mingguan">Mingguan</option>
              <option value="bulanan">Bulanan</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="averageExpense">
              Pengeluaran rata-rata (opsional)
            </Label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground">
                Rp
              </span>
              <Input
                id="averageExpense"
                type="number"
                min={0}
                step={1000}
                placeholder="0"
                className="h-12 rounded-xl pl-11"
                {...register("averageExpense")}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="priorityCategory">
              Prioritas pengeluaran pangan
            </Label>
            <select
              id="priorityCategory"
              className="h-12 w-full rounded-xl border border-line bg-background px-4 text-sm text-ink outline-none focus:border-brand focus:ring-3 focus:ring-brand/15"
              {...register("priorityCategory")}
            >
              {Object.entries(categoryLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-line/80 bg-card p-5 sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-ink">
              Pembagian anggaran
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Pilih metode persentase atau nominal sesuai kebutuhan.
            </p>
          </div>
          <div className="flex rounded-xl bg-sand p-1">
            <label className="cursor-pointer">
              <input
                type="radio"
                value="persentase"
                className="sr-only"
                {...register("allocationMethod")}
              />
              <span
                className={`block rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                  allocationMethod === "persentase"
                    ? "bg-brand text-brand-foreground"
                    : "text-muted-foreground"
                }`}
              >
                Persentase
              </span>
            </label>
            <label className="cursor-pointer">
              <input
                type="radio"
                value="nominal"
                className="sr-only"
                {...register("allocationMethod")}
              />
              <span
                className={`block rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                  allocationMethod === "nominal"
                    ? "bg-brand text-brand-foreground"
                    : "text-muted-foreground"
                }`}
              >
                Nominal
              </span>
            </label>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {fields.map((field, index) => {
            const category = field.category;
            return (
              <div
                key={field.id}
                className="grid gap-3 rounded-2xl border border-line/80 bg-background p-4 sm:grid-cols-[1fr_180px]"
              >
                <div>
                  <p className="font-semibold text-ink">
                    {categoryLabels[category]}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {allocationMethod === "persentase"
                      ? "Masukkan persentase alokasi."
                      : "Masukkan nominal alokasi."}
                  </p>
                </div>
                <div className="relative">
                  {allocationMethod === "nominal" ? (
                    <>
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground">
                        Rp
                      </span>
                      <Input
                        type="number"
                        min={0}
                        step={1000}
                        className="h-11 rounded-xl pl-10"
                        {...register(`allocations.${index}.nominal`)}
                      />
                    </>
                  ) : (
                    <>
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        step={1}
                        className="h-11 rounded-xl pr-10"
                        {...register(`allocations.${index}.percentage`)}
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground">
                        %
                      </span>
                    </>
                  )}
                </div>
                <input
                  type="hidden"
                  {...register(`allocations.${index}.category`)}
                />
              </div>
            );
          })}
        </div>

        {errors.allocations?.message ? (
          <p className="mt-4 text-sm text-destructive">
            {errors.allocations.message}
          </p>
        ) : null}
        {errors.allocations?.root?.message ? (
          <p className="mt-4 text-sm text-destructive">
            {errors.allocations.root.message}
          </p>
        ) : null}
        {errors.root?.message ? (
          <p className="mt-4 text-sm text-destructive">
            {errors.root.message}
          </p>
        ) : null}

        <div className="mt-5 flex flex-wrap gap-3 text-sm">
          {allocationMethod === "persentase" ? (
            <span
              className={`rounded-full px-3 py-1 font-semibold ${
                Math.abs(percentageTotal - 100) < 0.01
                  ? "bg-brand-soft text-brand"
                  : "bg-destructive/10 text-destructive"
              }`}
            >
              Total: {percentageTotal}% / 100%
            </span>
          ) : (
            <span
              className={`rounded-full px-3 py-1 font-semibold ${
                nominalTotal <= numericBudget
                  ? "bg-brand-soft text-brand"
                  : "bg-destructive/10 text-destructive"
              }`}
            >
              Total: {currencyFormatter.format(nominalTotal)} /{" "}
              {currencyFormatter.format(numericBudget)}
            </span>
          )}
        </div>
      </section>

      <section className="rounded-3xl border border-line/80 bg-card p-5 sm:p-7">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-2xl bg-signal-soft text-ink">
            <PieChart aria-hidden="true" className="size-5" />
          </span>
          <div>
            <h2 className="text-xl font-semibold text-ink">
              Ringkasan alokasi
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Visualisasi pembagian anggaran yang sedang disusun.
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {(allocations ?? []).map((allocation) => {
            const percentage =
              allocationMethod === "persentase"
                ? Number(allocation.percentage) || 0
                : numericBudget > 0
                  ? ((Number(allocation.nominal) || 0) / numericBudget) * 100
                  : 0;
            const nominal =
              allocationMethod === "nominal"
                ? Number(allocation.nominal) || 0
                : numericBudget * (percentage / 100);

            return (
              <div key={allocation.category}>
                <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                  <span className="font-medium text-ink">
                    {categoryLabels[allocation.category]}
                  </span>
                  <span className="text-muted-foreground">
                    {currencyFormatter.format(nominal)} ·{" "}
                    {percentage.toFixed(1)}%
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-sand">
                  <div
                    className="h-full rounded-full bg-brand transition-all"
                    style={{ width: `${Math.min(100, percentage)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          Persentase ideal tidak ditetapkan; pengguna menentukan alokasi.
        </p>
        <button
          type="submit"
          disabled={isSubmitting || !isReady}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand px-6 text-sm font-semibold text-brand-foreground transition-all hover:-translate-y-0.5 hover:bg-brand/90 disabled:pointer-events-none disabled:opacity-60"
        >
          {saved ? (
            <>
              <CheckCircle2 aria-hidden="true" className="size-4" />
              Anggaran tersimpan
            </>
          ) : (
            <>
              <Save aria-hidden="true" className="size-4" />
              Simpan anggaran
            </>
          )}
        </button>
      </div>
    </form>
  );
}
