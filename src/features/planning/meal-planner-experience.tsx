
"use client";

import {
  ArrowRight,
  CalendarDays,
  CalendarCheck2,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Coffee,
  LoaderCircle,
  Moon,
  Plus,
  Sparkles,
  Sun,
  Sunset,
  Trash2,
  Utensils,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { usePlanningStorage } from "@/hooks/use-planning-storage";
import { useRecommendationSource } from "@/hooks/use-recommendation-source";
import {
  addMealEntry,
  clearMealPlan,
  copyPlanDay,
  createAutomaticMealPlan,
  createEmptyMealPlan,
  createMealEntryFromRecommendation,
  getMealPlanSourceStale,
  getMealPlanTotal,
  mealSlotLabels,
  mealSlots,
  removeMealEntry,
  replaceMealEntry,
  updateMealEntry,
} from "@/lib/planner-engine";
import type {
  MealPlanData,
  MealSlot,
  PlanningPeriod,
} from "@/types/planning";

const currencyFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const slotStyles: Record<
  MealSlot,
  {
    background: string;
    iconBackground: string;
    iconColor: string;
  }
> = {
  sarapan: {
    background: "bg-[#FFF8E9]",
    iconBackground: "bg-[#F6E8C7]",
    iconColor: "text-[#A77B29]",
  },
  "makan-siang": {
    background: "bg-[#EDF4E9]",
    iconBackground: "bg-[#DCE9D5]",
    iconColor: "text-[#52785B]",
  },
  "makan-malam": {
    background: "bg-[#EEF0F7]",
    iconBackground: "bg-[#DFE3F0]",
    iconColor: "text-[#69799D]",
  },
  camilan: {
    background: "bg-[#F8EDF0]",
    iconBackground: "bg-[#F0DCE2]",
    iconColor: "text-[#A76B7D]",
  },
};

function getSlotIcon(slot: MealSlot) {
  switch (slot) {
    case "sarapan":
      return Sun;
    case "makan-siang":
      return Sunset;
    case "makan-malam":
      return Moon;
    case "camilan":
      return Coffee;
  }
}

export function MealPlannerExperience() {
  const planning = usePlanningStorage();
  const source = useRecommendationSource();

  const [selectedFoodId, setSelectedFoodId] = useState("");
  const [selectedSlot, setSelectedSlot] =
    useState<MealSlot>("sarapan");
  const [copyTarget, setCopyTarget] = useState("1");
  const [isGenerating, setIsGenerating] = useState(false);

  const plan = planning.data.mealPlan;
  const activeDayIndex = plan?.activeDayIndex ?? 0;

  const activeDay = plan?.days.find(
    (day) => day.dayIndex === activeDayIndex,
  );

  const sourceReady =
    source.result.status === "success" &&
    source.result.normalizedInput !== null;

  const stale =
    plan !== null &&
    getMealPlanSourceStale(plan, source.fingerprint);

  const recommendations =
    source.result.status === "success"
      ? source.result.recommendations
      : [];

  const allEntries =
    plan?.days.flatMap((day) =>
      mealSlots.flatMap((slot) => day.slots[slot]),
    ) ?? [];

  const totalItems = allEntries.length;

  const filledSlots =
    plan?.days.reduce(
      (total, day) =>
        total +
        mealSlots.filter(
          (slot) => day.slots[slot].length > 0,
        ).length,
      0,
    ) ?? 0;

  const plannedDays =
    plan?.days.filter((day) =>
      mealSlots.some((slot) => day.slots[slot].length > 0),
    ).length ?? 0;

  
  const categorySummary = Array.from(
    new Set(allEntries.map((entry) => entry.category)),
  )
    .map((category) => {
      const items = allEntries.filter(
        (entry) => entry.category === category,
      );

      return {
        category,
        count: items.length,
        cost: items.reduce(
          (sum, entry) => sum + entry.estimatedCost,
          0,
        ),
      };
    })
    .sort((a, b) => b.count - a.count);

  const maxCategoryCount = Math.max(
    ...categorySummary.map((item) => item.count),
    1,
  );

  const dailyCostSummary =
    plan?.days.map((day) => ({
      label: day.label,
      index: day.dayIndex,
      cost: mealSlots.reduce(
        (total, slot) =>
          total +
          day.slots[slot].reduce(
            (sum, entry) => sum + entry.estimatedCost,
            0,
          ),
        0,
      ),
      count: mealSlots.reduce(
        (total, slot) => total + day.slots[slot].length,
        0,
      ),
    })) ?? [];

  const maxDailyCost = Math.max(
    ...dailyCostSummary.map((day) => day.cost),
    1,
  );


  function savePlan(next: MealPlanData) {
    planning.saveSection("mealPlan", next);
  }

  function ensurePlan(period: PlanningPeriod): MealPlanData {
    return (
      plan ??
      createEmptyMealPlan(period, {
        fingerprint: source.fingerprint,
        recommendations,
      })
    );
  }

  function handlePeriodChange(period: PlanningPeriod) {
    const next = createEmptyMealPlan(period, {
      fingerprint: source.fingerprint,
      recommendations,
    });

    savePlan(next);
  }

  function handleGenerate() {
    if (!sourceReady) return;

    setIsGenerating(true);

    window.setTimeout(() => {
      const period = plan?.period ?? "mingguan";

      const next = createAutomaticMealPlan(period, {
        fingerprint: source.fingerprint,
        recommendations,
      });

      savePlan(next);
      setIsGenerating(false);
    }, 220);
  }

  function handleAdd() {
    if (!sourceReady || !selectedFoodId) return;

    const recommendation = recommendations.find(
      (item) => item.item.id === selectedFoodId,
    );

    if (!recommendation) return;

    const current = ensurePlan(plan?.period ?? "mingguan");

    const entry = createMealEntryFromRecommendation(
      recommendation,
      recommendation.quantity,
    );

    savePlan(
      addMealEntry(
        current,
        activeDayIndex,
        selectedSlot,
        entry,
      ),
    );

    setSelectedFoodId("");
  }

  function handleCopyDay() {
    if (!plan) return;

    const target = Number(copyTarget);

    if (
      Number.isNaN(target) ||
      target < 0 ||
      target >= plan.days.length ||
      target === activeDayIndex
    ) {
      return;
    }

    savePlan(copyPlanDay(plan, activeDayIndex, target));
  }

  function getFoodImage(foodId: string) {
    const recommendation = recommendations.find(
      (item) => item.item.id === foodId,
    );

    if (!recommendation) return undefined;

    // Gambar diambil dari dataset rekomendasi tanpa mengubah
    // struktur penyimpanan MealPlanEntry.
    return (
      recommendation.item as typeof recommendation.item & {
        image?: string;
      }
    ).image;
  }

  if (!planning.isReady || !source.isReady) {
    return (
      <div className="grid min-h-[60vh] place-items-center text-sm text-muted-foreground">
        Memuat rencana konsumsi...
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1200px] space-y-6 pb-10">
      
      {/* HEADER */}
      <section className="relative isolate min-h-[280px] overflow-hidden rounded-[28px] bg-[#173326] px-6 py-8 text-white sm:px-9 sm:py-9">
        <div className="absolute -right-16 -top-24 size-72 rounded-full border-[48px] border-white/[0.05]" />
        <div className="absolute -bottom-28 right-36 size-64 rounded-full bg-[#52785B]/30 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-32 w-full bg-gradient-to-t from-black/10 to-transparent" />

        {/* FOOD DECORATION */}
        <div className="pointer-events-none absolute -right-4 top-0 hidden h-full w-[48%] md:block">
          <div className="absolute right-10 top-5 size-56 rounded-full bg-[#D9E5C7]/10 blur-2xl" />
          <img
            src="/images/foods/tomat.png"
            alt=""
            className="absolute right-8 top-8 w-36 rotate-12 object-contain drop-shadow-2xl"
          />
          <img
            src="/images/foods/wortel.png"
            alt=""
            className="absolute right-36 top-28 w-32 -rotate-12 object-contain drop-shadow-2xl"
          />
          <img
            src="/images/foods/kangkung.png"
            alt=""
            className="absolute right-56 top-5 w-36 rotate-6 object-contain drop-shadow-2xl"
          />
          <img
            src="/images/foods/beras.png"
            alt=""
            className="absolute bottom-0 right-5 w-32 -rotate-6 object-contain drop-shadow-2xl"
          />
        </div>

        <div className="relative z-10 max-w-[620px]">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-[#DCE9D5] backdrop-blur-sm">
            <CalendarDays className="size-3.5" />
            PERENCANAAN KONSUMSI
          </div>

          <h1 className="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl">
            Meal Planner
          </h1>

          <p className="mt-3 max-w-lg text-sm leading-7 text-white/65 sm:text-base">
            Rencanakan konsumsi pangan rumah tangga dengan lebih
            teratur. Atur menu harian, sesuaikan kebutuhan bahan,
            dan pantau estimasi anggaran.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.08] px-3.5 py-2.5 text-sm text-white/85 backdrop-blur-sm">
              <Utensils className="size-4 text-[#D5E5C8]" />
              Perencanaan pangan
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.08] px-3.5 py-2.5 text-sm text-white/85 backdrop-blur-sm">
              <Wallet className="size-4 text-[#E8C982]" />
              Kontrol anggaran
            </div>
          </div>
        </div>
      </section>


      {/* ERROR */}
      {planning.error || source.error ? (
        <div
          role="alert"
          className="rounded-2xl border border-destructive/25 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {planning.error ?? source.error}
        </div>
      ) : null}

      {/* SOURCE NOT READY */}
      {!sourceReady ? (
        <section className="rounded-3xl border border-[#D8E4D3] bg-[#EDF4E9] p-6 sm:p-8">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-white text-[#52785B]">
            <Sparkles className="size-6" />
          </div>

          <h2 className="mt-5 text-xl font-semibold text-[#173326]">
            Rekomendasi belum tersedia
          </h2>

          <p className="mt-2 max-w-xl text-sm leading-6 text-[#667467]">
            Lengkapi profil rumah tangga dan anggaran, kemudian
            hasilkan rekomendasi pangan terlebih dahulu untuk
            menggunakan Meal Planner.
          </p>

          <Link
            href="/dashboard/rekomendasi"
            className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-[#52785B] px-5 text-sm font-semibold text-white transition hover:bg-[#416449]"
          >
            Buka rekomendasi
            <ArrowRight className="size-4" />
          </Link>
        </section>
      ) : (
        <>
          {/* STALE NOTICE */}
          {stale ? (
            <section
              role="status"
              className="rounded-2xl border border-[#E8D7A9] bg-[#FFF8E9] p-4 text-sm leading-6 text-[#80652E]"
            >
              Rekomendasi sumber telah berubah. Rencana lama tetap
              tersimpan, tetapi buat ulang rekomendasi sebelum
              menghasilkan rencana otomatis yang baru.
            </section>
          ) : null}

          {/* SUMMARY */}
          
          {/* SUMMARY */}
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="group rounded-2xl border border-[#E8E3D8] bg-white p-5 transition hover:-translate-y-1 hover:shadow-md">
              <div className="flex items-center justify-between">
                <div className="flex size-11 items-center justify-center rounded-xl bg-[#EDF4E9] text-[#52785B]">
                  <Wallet className="size-5" />
                </div>
                <span className="rounded-full bg-[#EDF4E9] px-2.5 py-1 text-[10px] font-bold tracking-wide text-[#52785B]">
                  BIAYA
                </span>
              </div>
              <p className="mt-5 text-2xl font-bold tracking-tight text-[#173326]">
                {currencyFormatter.format(
                  plan ? getMealPlanTotal(plan) : 0,
                )}
              </p>
              <p className="mt-1 text-xs text-[#858C82]">
                Estimasi biaya seluruh jadwal
              </p>
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#EDF0E9]">
                <div className="h-full w-[72%] rounded-full bg-[#52785B]" />
              </div>
            </div>

            <div className="group rounded-2xl border border-[#E8E3D8] bg-white p-5 transition hover:-translate-y-1 hover:shadow-md">
              <div className="flex items-center justify-between">
                <div className="flex size-11 items-center justify-center rounded-xl bg-[#FFF5DF] text-[#A77B29]">
                  <Utensils className="size-5" />
                </div>
                <span className="rounded-full bg-[#FFF5DF] px-2.5 py-1 text-[10px] font-bold tracking-wide text-[#A77B29]">
                  PANGAN
                </span>
              </div>
              <p className="mt-5 text-2xl font-bold tracking-tight text-[#173326]">
                {totalItems}
                <span className="ml-1.5 text-sm font-medium text-[#858C82]">
                  bahan
                </span>
              </p>
              <p className="mt-1 text-xs text-[#858C82]">
                Total bahan dalam jadwal
              </p>
              <div className="mt-4 flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-[#E8C982]" />
                <span className="text-[11px] text-[#858C82]">
                  {totalItems > 0 ? "Jadwal sudah memiliki bahan" : "Belum ada bahan pangan"}
                </span>
              </div>
            </div>

            <div className="group rounded-2xl border border-[#E8E3D8] bg-white p-5 transition hover:-translate-y-1 hover:shadow-md">
              <div className="flex items-center justify-between">
                <div className="flex size-11 items-center justify-center rounded-xl bg-[#EEF0F7] text-[#69799D]">
                  <CalendarCheck2 className="size-5" />
                </div>
                <span className="rounded-full bg-[#EEF0F7] px-2.5 py-1 text-[10px] font-bold tracking-wide text-[#69799D]">
                  JADWAL
                </span>
              </div>
              <p className="mt-5 text-2xl font-bold tracking-tight text-[#173326]">
                {filledSlots}
                <span className="ml-1.5 text-sm font-medium text-[#858C82]">
                  slot
                </span>
              </p>
              <p className="mt-1 text-xs text-[#858C82]">
                Slot konsumsi yang terisi
              </p>
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#EEF0F7]">
                <div
                  className="h-full rounded-full bg-[#8997B8] transition-all"
                  style={{
                    width: `${plan && plan.days.length > 0 ? (filledSlots / (plan.days.length * mealSlots.length)) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>

            <div className="group rounded-2xl border border-[#E8E3D8] bg-white p-5 transition hover:-translate-y-1 hover:shadow-md">
              <div className="flex items-center justify-between">
                <div className="flex size-11 items-center justify-center rounded-xl bg-[#F8EDF0] text-[#A76B7D]">
                  <Check className="size-5" />
                </div>
                <span className="rounded-full bg-[#F8EDF0] px-2.5 py-1 text-[10px] font-bold tracking-wide text-[#A76B7D]">
                  PROGRES
                </span>
              </div>
              <p className="mt-5 text-2xl font-bold tracking-tight text-[#173326]">
                {plannedDays}
                <span className="ml-1 text-sm font-medium text-[#858C82]">
                  / {plan?.days.length ?? 0} hari
                </span>
              </p>
              <p className="mt-1 text-xs text-[#858C82]">
                Hari dengan jadwal konsumsi
              </p>
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#F8EDF0]">
                <div
                  className="h-full rounded-full bg-[#C68B9B] transition-all"
                  style={{
                    width: `${plan && plan.days.length > 0 ? (plannedDays / plan.days.length) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>
          </section>


          {/* PERIOD AND GENERATION */}
          <section className="rounded-3xl border border-[#E8E3D8] bg-white p-5 sm:p-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#52785B]">
                  Pengaturan jadwal
                </p>
                <h2 className="mt-2 text-xl font-semibold text-[#173326]">
                  Periode perencanaan
                </h2>
                <p className="mt-1 text-sm text-[#858C82]">
                  Tentukan rentang waktu konsumsi rumah tangga.
                </p>
              </div>

              <div className="flex rounded-xl bg-[#F3F1E9] p-1">
                {(["harian", "mingguan"] as PlanningPeriod[]).map(
                  (period) => (
                    <button
                      key={period}
                      type="button"
                      onClick={() => handlePeriodChange(period)}
                      className={`rounded-lg px-5 py-2.5 text-sm font-semibold transition ${
                        plan?.period === period
                          ? "bg-[#52785B] text-white shadow-sm"
                          : "text-[#727A70] hover:text-[#173326]"
                      }`}
                    >
                      {period === "harian" ? "Harian" : "Mingguan"}
                    </button>
                  ),
                )}
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-3 border-t border-[#EEEAE1] pt-5 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={handleGenerate}
                disabled={isGenerating || stale}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#52785B] px-5 text-sm font-semibold text-white transition hover:bg-[#416449] disabled:pointer-events-none disabled:opacity-50"
              >
                {isGenerating ? (
                  <LoaderCircle className="size-4 animate-spin" />
                ) : (
                  <Sparkles className="size-4" />
                )}
                {isGenerating
                  ? "Menyusun rencana..."
                  : "Buat rencana otomatis"}
              </button>

              {plan ? (
                <button
                  type="button"
                  onClick={() => savePlan(clearMealPlan(plan))}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#EAD6D3] px-4 text-sm font-semibold text-[#A45D55] transition hover:bg-[#FBF0EE]"
                >
                  <Trash2 className="size-4" />
                  Hapus jadwal
                </button>
              ) : null}

              <p className="text-xs leading-5 text-[#92978E] sm:ml-auto sm:max-w-[230px] sm:text-right">
                Rencana otomatis menggunakan hasil rekomendasi pangan.
              </p>
            </div>
          </section>

          {/* PLAN EXISTS */}
          {plan ? (
            <>
              {/* ADD FOOD */}
              <section className="overflow-hidden rounded-3xl border border-[#E8E3D8] bg-white">
                <div className="border-b border-[#EEEAE1] px-5 py-5 sm:px-6">
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 items-center justify-center rounded-xl bg-[#EDF4E9] text-[#52785B]">
                      <Plus className="size-5" />
                    </div>
                    <div>
                      <h2 className="font-semibold text-[#173326]">
                        Tambahkan bahan pangan
                      </h2>
                      <p className="mt-0.5 text-xs text-[#858C82]">
                        Pilih bahan rekomendasi untuk jadwal makan.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid gap-3 p-5 sm:grid-cols-[1fr_190px_auto] sm:p-6">
                  <div>
                    <label
                      htmlFor="meal-food"
                      className="mb-2 block text-xs font-semibold text-[#596458]"
                    >
                      Bahan pangan
                    </label>
                    <select
                      id="meal-food"
                      value={selectedFoodId}
                      onChange={(event) =>
                        setSelectedFoodId(event.target.value)
                      }
                      className="h-11 w-full rounded-xl border border-[#E5E1D7] bg-[#FAF9F5] px-3 text-sm text-[#173326] outline-none transition focus:border-[#8BA58B]"
                    >
                      <option value="">Pilih bahan pangan</option>
                      {recommendations.map((recommendation) => (
                        <option
                          key={recommendation.item.id}
                          value={recommendation.item.id}
                        >
                          {recommendation.item.name} —{" "}
                          {currencyFormatter.format(
                            recommendation.item.estimatedPricePerUnit,
                          )}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="meal-slot"
                      className="mb-2 block text-xs font-semibold text-[#596458]"
                    >
                      Waktu konsumsi
                    </label>
                    <select
                      id="meal-slot"
                      value={selectedSlot}
                      onChange={(event) =>
                        setSelectedSlot(event.target.value as MealSlot)
                      }
                      className="h-11 w-full rounded-xl border border-[#E5E1D7] bg-[#FAF9F5] px-3 text-sm text-[#173326] outline-none focus:border-[#8BA58B]"
                    >
                      {mealSlots.map((slot) => (
                        <option key={slot} value={slot}>
                          {mealSlotLabels[slot]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={handleAdd}
                      disabled={!selectedFoodId}
                      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#52785B] px-5 text-sm font-semibold text-white transition hover:bg-[#416449] disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
                    >
                      <Plus className="size-4" />
                      Tambahkan
                    </button>
                  </div>
                </div>
              </section>

              
              {/* FOOD INSPIRATION */}
              <section className="overflow-hidden rounded-3xl border border-[#E8E3D8] bg-[#F9F8F2] p-5 sm:p-6">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#52785B]">
                      Food inspiration
                    </p>
                    <h2 className="mt-1 text-xl font-semibold text-[#173326]">
                      Pilihan bahan pangan
                    </h2>
                    <p className="mt-1 text-sm text-[#858C82]">
                      Bahan pangan dari hasil rekomendasi yang bisa
                      dimasukkan ke jadwal konsumsi.
                    </p>
                  </div>
                  <span className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#52785B]">
                    {recommendations.length} rekomendasi tersedia
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
                  {recommendations.slice(0, 4).map((recommendation) => {
                    const food = recommendation.item;
                    const image = (
                      food as typeof food & { image?: string }
                    ).image;

                    return (
                      <article
                        key={food.id}
                        className="group overflow-hidden rounded-2xl border border-[#E8E3D8] bg-white transition hover:-translate-y-1 hover:shadow-md"
                      >
                        <div className="relative flex h-32 items-center justify-center overflow-hidden bg-[#F0F1E8] sm:h-40">
                          {image ? (
                            <img
                              src={image}
                              alt={food.name}
                              className="size-full object-contain p-3 transition duration-300 group-hover:scale-110"
                            />
                          ) : (
                            <Utensils className="size-9 text-[#A2AD9B]" />
                          )}
                          <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-1 text-[9px] font-semibold text-[#52785B] shadow-sm">
                            Rekomendasi
                          </span>
                        </div>

                        <div className="p-3">
                          <h3 className="truncate text-sm font-semibold text-[#173326]">
                            {food.name}
                          </h3>
                          <p className="mt-1 text-xs text-[#858C82]">
                            {currencyFormatter.format(
                              food.estimatedPricePerUnit,
                            )}{" "}
                            / {food.unit}
                          </p>

                          <button
                            type="button"
                            onClick={() => {
                              setSelectedFoodId(food.id);
                              setSelectedSlot("makan-siang");
                            }}
                            className="mt-3 flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[#EDF4E9] text-xs font-semibold text-[#52785B] transition hover:bg-[#52785B] hover:text-white"
                          >
                            <Plus className="size-3.5" />
                            Pilih bahan
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {recommendations.length === 0 ? (
                  <p className="py-6 text-center text-sm text-[#858C82]">
                    Belum ada bahan rekomendasi untuk ditampilkan.
                  </p>
                ) : null}
              </section>


              {/* WEEKLY OVERVIEW */}
              {plan.period === "mingguan" ? (
                <section className="overflow-hidden rounded-3xl border border-[#E8E3D8] bg-white p-5 sm:p-6">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#52785B]">
                        Weekly overview
                      </p>
                      <h3 className="mt-1 text-lg font-semibold text-[#173326]">
                        Gambaran konsumsi mingguan
                      </h3>
                      <p className="mt-1 text-xs text-[#858C82]">
                        Pantau kelengkapan rencana konsumsi setiap hari.
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#EDF4E9] px-3 py-2 text-sm font-bold text-[#52785B]">
                      {Math.round((plannedDays / Math.max(plan.days.length, 1)) * 100)}% terencana
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-7 gap-2">
                    {plan.days.map((day) => {
                      const count = mealSlots.filter(
                        (slot) => day.slots[slot].length > 0,
                      ).length;

                      const isActive = day.dayIndex === activeDayIndex;
                      const percentage = (count / mealSlots.length) * 100;

                      return (
                        <button
                          key={day.dayIndex}
                          type="button"
                          onClick={() =>
                            savePlan({
                              ...plan,
                              activeDayIndex: day.dayIndex,
                            })
                          }
                          className={`rounded-2xl border p-2 text-center transition sm:p-3 ${
                            isActive
                              ? "border-[#52785B] bg-[#EDF4E9]"
                              : "border-[#EEEAE1] bg-[#FDFCFA] hover:border-[#A7BBA1]"
                          }`}
                        >
                          <p className="truncate text-[10px] font-semibold text-[#858C82] sm:text-xs">
                            {day.label}
                          </p>

                          <div className="mx-auto my-3 flex size-8 items-center justify-center rounded-full bg-white text-xs font-bold text-[#173326] shadow-sm sm:size-10 sm:text-sm">
                            {day.dayIndex + 1}
                          </div>

                          <div className="h-1.5 overflow-hidden rounded-full bg-[#E9E7DE]">
                            <div
                              className="h-full rounded-full bg-[#52785B] transition-all"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>

                          <p className="mt-2 text-[9px] font-medium text-[#858C82] sm:text-[10px]">
                            {count}/4 slot
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-5 flex flex-wrap gap-4 border-t border-[#EEEAE1] pt-4">
                    <div className="flex items-center gap-2 text-xs text-[#858C82]">
                      <span className="size-2 rounded-full bg-[#52785B]" />
                      Sudah terisi
                    </div>
                    <div className="flex items-center gap-2 text-xs text-[#858C82]">
                      <span className="size-2 rounded-full bg-[#E9E7DE]" />
                      Belum terisi
                    </div>
                  </div>
                </section>
              ) : null}

              
              {/* CONSUMPTION ANALYTICS */}
              <section className="grid gap-4 lg:grid-cols-2">
                {/* CATEGORY DISTRIBUTION */}
                <div className="rounded-3xl border border-[#E8E3D8] bg-white p-5 sm:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#52785B]">
                        Food composition
                      </p>
                      <h3 className="mt-1 text-lg font-semibold text-[#173326]">
                        Komposisi bahan pangan
                      </h3>
                    </div>
                    <div className="flex size-10 items-center justify-center rounded-xl bg-[#EDF4E9] text-[#52785B]">
                      <Utensils className="size-5" />
                    </div>
                  </div>

                  {categorySummary.length > 0 ? (
                    <div className="mt-6 space-y-5">
                      {categorySummary.map((item, index) => (
                        <div key={item.category}>
                          <div className="mb-2 flex items-center justify-between gap-2">
                            <span className="text-sm font-medium capitalize text-[#465345]">
                              {String(item.category).replaceAll("-", " ")}
                            </span>
                            <span className="text-xs text-[#858C82]">
                              {item.count} bahan
                            </span>
                          </div>

                          <div className="h-2.5 overflow-hidden rounded-full bg-[#F0EFE8]">
                            <div
                              className={`h-full rounded-full transition-all ${
                                index % 4 === 0
                                  ? "bg-[#52785B]"
                                  : index % 4 === 1
                                    ? "bg-[#D3B16A]"
                                    : index % 4 === 2
                                      ? "bg-[#8997B8]"
                                      : "bg-[#C68B9B]"
                              }`}
                              style={{
                                width: `${(item.count / maxCategoryCount) * 100}%`,
                              }}
                            />
                          </div>

                          <p className="mt-1.5 text-[11px] text-[#92978E]">
                            Estimasi biaya: {currencyFormatter.format(item.cost)}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-8 rounded-2xl bg-[#F9F8F2] px-4 py-8 text-center">
                      <p className="text-sm text-[#858C82]">
                        Komposisi bahan akan muncul setelah jadwal diisi.
                      </p>
                    </div>
                  )}
                </div>

                {/* DAILY COST */}
                <div className="rounded-3xl border border-[#E8E3D8] bg-white p-5 sm:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#52785B]">
                        Budget distribution
                      </p>
                      <h3 className="mt-1 text-lg font-semibold text-[#173326]">
                        Estimasi biaya harian
                      </h3>
                    </div>
                    <div className="flex size-10 items-center justify-center rounded-xl bg-[#FFF5DF] text-[#A77B29]">
                      <Wallet className="size-5" />
                    </div>
                  </div>

                  <div className="mt-6 space-y-4">
                    {dailyCostSummary.map((day) => (
                      <button
                        key={day.index}
                        type="button"
                        onClick={() =>
                          savePlan({
                            ...plan!,
                            activeDayIndex: day.index,
                          })
                        }
                        className="w-full text-left"
                      >
                        <div className="mb-1.5 flex items-center justify-between gap-3">
                          <span className="text-sm font-medium text-[#465345]">
                            {day.label}
                          </span>
                          <span className="text-xs font-semibold text-[#52785B]">
                            {currencyFormatter.format(day.cost)}
                          </span>
                        </div>

                        <div className="h-3 overflow-hidden rounded-full bg-[#F0EFE8]">
                          <div
                            className="h-full rounded-full bg-[#52785B] transition-all"
                            style={{
                              width: `${(day.cost / maxDailyCost) * 100}%`,
                            }}
                          />
                        </div>

                        <p className="mt-1 text-[10px] text-[#92978E]">
                          {day.count} bahan pangan terjadwal
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              </section>


              {/* ACTIVE DAY */}
              {activeDay ? (
                <section>
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <h2 className="text-lg font-semibold text-[#173326]">
                        {activeDay.label}
                      </h2>
                      <p className="mt-1 text-xs text-[#858C82]">
                        Atur bahan pangan berdasarkan waktu konsumsi.
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#EDF4E9] px-3 py-2 text-xs font-semibold text-[#52785B]">
                      {mealSlots.reduce(
                        (sum, slot) =>
                          sum + activeDay.slots[slot].length,
                        0,
                      )}{" "}
                      bahan
                    </div>
                  </div>

                  <div className="grid gap-4 lg:grid-cols-2">
                    {mealSlots.map((slot) => {
                      const Icon = getSlotIcon(slot);
                      const entries = activeDay.slots[slot];
                      const style = slotStyles[slot];

                      const slotTotal = entries.reduce(
                        (sum, entry) =>
                          sum + entry.estimatedCost,
                        0,
                      );

                      return (
                        <article
                          key={slot}
                          className="overflow-hidden rounded-3xl border border-[#E8E3D8] bg-white"
                        >
                          <div className={`flex items-center justify-between px-5 py-4 ${style.background}`}>
                            <div className="flex items-center gap-3">
                              <div className={`flex size-10 items-center justify-center rounded-xl ${style.iconBackground} ${style.iconColor}`}>
                                <Icon className="size-5" />
                              </div>

                              <div>
                                <h3 className="font-semibold text-[#173326]">
                                  {mealSlotLabels[slot]}
                                </h3>
                                <p className="mt-0.5 text-xs text-[#777F74]">
                                  {entries.length} bahan pangan
                                </p>
                              </div>
                            </div>

                            <span className="text-sm font-bold text-[#173326]">
                              {currencyFormatter.format(slotTotal)}
                            </span>
                          </div>

                          <div className="space-y-3 p-4 sm:p-5">
                            {entries.map((entry) => {
                              const image = getFoodImage(entry.foodId);

                              return (
                                <div
                                  key={entry.id}
                                  className="rounded-2xl border border-[#EEEAE1] bg-[#FDFCFA] p-3 transition hover:border-[#C8D5C2]"
                                >
                                  <div className="flex items-center gap-3">
                                    <div className="flex size-[58px] shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#F0EFE8]">
                                      {image ? (
                                        <img
                                          src={image}
                                          alt={entry.name}
                                          className="size-full object-contain p-1"
                                        />
                                      ) : (
                                        <Utensils className="size-5 text-[#9BA394]" />
                                      )}
                                    </div>

                                    <div className="min-w-0 flex-1">
                                      <p className="truncate text-sm font-semibold text-[#173326]">
                                        {entry.name}
                                      </p>
                                      <p className="mt-1 text-xs text-[#858C82]">
                                        {entry.quantity} {entry.unit}
                                      </p>
                                      <p className="mt-1 text-xs font-semibold text-[#52785B]">
                                        {currencyFormatter.format(
                                          entry.estimatedCost,
                                        )}
                                      </p>
                                    </div>

                                    <button
                                      type="button"
                                      onClick={() =>
                                        savePlan(
                                          removeMealEntry(
                                            plan,
                                            activeDayIndex,
                                            slot,
                                            entry.id,
                                          ),
                                        )
                                      }
                                      className="flex size-8 shrink-0 items-center justify-center rounded-lg text-[#B16D65] transition hover:bg-[#FBEEEC]"
                                      aria-label={`Hapus ${entry.name}`}
                                    >
                                      <Trash2 className="size-4" />
                                    </button>
                                  </div>

                                  <div className="mt-3 grid gap-3 border-t border-[#EEEAE1] pt-3 sm:grid-cols-2">
                                    <div>
                                      <label className="mb-1.5 block text-[11px] font-semibold text-[#777F74]">
                                        Jumlah ({entry.unit})
                                      </label>
                                      <input
                                        type="number"
                                        min={0.1}
                                        step={0.1}
                                        value={entry.quantity}
                                        onChange={(event) =>
                                          savePlan(
                                            updateMealEntry(
                                              plan,
                                              activeDayIndex,
                                              slot,
                                              entry.id,
                                              {
                                                quantity:
                                                  Number(event.target.value) ||
                                                  0.1,
                                              },
                                            ),
                                          )
                                        }
                                        className="h-9 w-full rounded-lg border border-[#E5E1D7] bg-white px-3 text-sm text-[#173326] outline-none focus:border-[#8BA58B]"
                                      />
                                    </div>

                                    <div>
                                      <label className="mb-1.5 block text-[11px] font-semibold text-[#777F74]">
                                        Ganti bahan pangan
                                      </label>
                                      <select
                                        value={entry.foodId}
                                        onChange={(event) => {
                                          const recommendation =
                                            recommendations.find(
                                              (item) =>
                                                item.item.id ===
                                                event.target.value,
                                            );

                                          if (!recommendation) return;

                                          savePlan(
                                            replaceMealEntry(
                                              plan,
                                              activeDayIndex,
                                              slot,
                                              entry.id,
                                              recommendation,
                                            ),
                                          );
                                        }}
                                        className="h-9 w-full rounded-lg border border-[#E5E1D7] bg-white px-2 text-xs text-[#173326] outline-none focus:border-[#8BA58B]"
                                      >
                                        {recommendations.map(
                                          (recommendation) => (
                                            <option
                                              key={recommendation.item.id}
                                              value={recommendation.item.id}
                                            >
                                              {recommendation.item.name}
                                            </option>
                                          ),
                                        )}
                                      </select>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}

                            {entries.length === 0 ? (
                              <div className="rounded-2xl border border-dashed border-[#DDDCD2] px-4 py-7 text-center">
                                <div className="mx-auto flex size-10 items-center justify-center rounded-full bg-[#F3F1E9] text-[#8C9687]">
                                  <Icon className="size-5" />
                                </div>
                                <p className="mt-3 text-sm font-medium text-[#647061]">
                                  Belum ada jadwal pangan
                                </p>
                                <p className="mt-1 text-xs text-[#92978E]">
                                  Tambahkan bahan pangan untuk waktu makan ini.
                                </p>
                              </div>
                            ) : null}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              ) : null}

              {/* COPY DAY */}
              {plan.period === "mingguan" ? (
                <section className="rounded-3xl border border-[#E8E3D8] bg-white p-5 sm:p-6">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#EEF0F7] text-[#69799D]">
                      <Copy className="size-5" />
                    </div>

                    <div className="flex-1">
                      <h3 className="font-semibold text-[#173326]">
                        Salin jadwal harian
                      </h3>
                      <p className="mt-1 text-xs leading-5 text-[#858C82]">
                        Salin seluruh jadwal hari aktif ke hari lainnya.
                      </p>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row">
                      <select
                        value={copyTarget}
                        onChange={(event) =>
                          setCopyTarget(event.target.value)
                        }
                        className="h-10 rounded-xl border border-[#E5E1D7] bg-[#FAF9F5] px-3 text-sm text-[#173326]"
                      >
                        {plan.days
                          .filter(
                            (day) =>
                              day.dayIndex !== activeDayIndex,
                          )
                          .map((day) => (
                            <option
                              key={day.dayIndex}
                              value={day.dayIndex}
                            >
                              {day.label}
                            </option>
                          ))}
                      </select>

                      <button
                        type="button"
                        onClick={handleCopyDay}
                        disabled={
                          Number(copyTarget) === activeDayIndex
                        }
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#52785B] px-4 text-sm font-semibold text-white transition hover:bg-[#416449] disabled:opacity-40"
                      >
                        <Copy className="size-4" />
                        Salin jadwal
                      </button>
                    </div>
                  </div>
                </section>
              ) : null}

              {/* BOTTOM SUMMARY */}
              <section className="rounded-3xl bg-[#173326] p-5 text-white sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#C5D9BE]">
                      Ringkasan biaya
                    </p>
                    <h2 className="mt-2 text-2xl font-bold tracking-tight">
                      {currencyFormatter.format(
                        getMealPlanTotal(plan),
                      )}
                    </h2>
                    <p className="mt-1 text-xs text-white/55">
                      Estimasi total biaya seluruh rencana konsumsi.
                    </p>
                  </div>

                  <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.07] p-4">
                    <div className="flex size-10 items-center justify-center rounded-xl bg-white/10 text-[#E8C982]">
                      <CalendarCheck2 className="size-5" />
                    </div>
                    <div>
                      <p className="text-lg font-bold">
                        {plannedDays} / {plan.days.length}
                      </p>
                      <p className="text-xs text-white/55">
                        Hari terencana
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            </>
          ) : (
            <section className="rounded-3xl border border-dashed border-[#DCDDD1] bg-white px-6 py-14 text-center">
              <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#EDF4E9] text-[#52785B]">
                <CalendarDays className="size-7" />
              </div>

              <h2 className="mt-5 text-lg font-semibold text-[#173326]">
                Rencana konsumsi belum dibuat
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#858C82]">
                Pilih periode perencanaan, kemudian buat jadwal
                otomatis berdasarkan rekomendasi pangan atau mulai
                menyusun jadwal secara manual.
              </p>

              <button
                type="button"
                onClick={() =>
                  savePlan(
                    createEmptyMealPlan("mingguan", {
                      fingerprint: source.fingerprint,
                      recommendations,
                    }),
                  )
                }
                className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-[#52785B] px-5 text-sm font-semibold text-white transition hover:bg-[#416449]"
              >
                <Plus className="size-4" />
                Mulai menyusun jadwal
              </button>
            </section>
          )}
        </>
      )}
    </div>
  );
}
