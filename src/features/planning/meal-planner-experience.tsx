"use client";

import {
  ArrowRight,
  CalendarDays,
  Copy,
  LoaderCircle,
  Plus,
  Sparkles,
  Trash2,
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

  function savePlan(next: MealPlanData) {
    planning.saveSection("mealPlan", next);
  }

  function ensurePlan(period: PlanningPeriod): MealPlanData {
    return plan ?? createEmptyMealPlan(period);
  }

  function handlePeriodChange(period: PlanningPeriod) {
    const next = createEmptyMealPlan(period, {
      fingerprint: source.fingerprint,
      recommendations:
        source.result.status === "success"
          ? source.result.recommendations
          : [],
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
        recommendations: source.result.recommendations,
      });
      savePlan(next);
      setIsGenerating(false);
    }, 220);
  }

  function handleAdd() {
    if (!sourceReady || !selectedFoodId) return;
    const recommendation =
      source.result.recommendations.find(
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
  }

  function handleCopyDay() {
    if (!plan) return;
    const target = Number(copyTarget);
    if (
      Number.isNaN(target) ||
      target < 0 ||
      target >= plan.days.length
    ) {
      return;
    }
    savePlan(copyPlanDay(plan, activeDayIndex, target));
  }

  if (!planning.isReady || !source.isReady) {
    return (
      <div className="grid min-h-[60vh] place-items-center text-sm text-muted-foreground">
        Memuat rencana konsumsi...
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1100px]">
      <section className="relative overflow-hidden rounded-[2rem] bg-ink px-6 py-8 text-brand-foreground sm:px-8 sm:py-10">
        <div className="absolute -right-16 -top-20 size-64 rounded-full border-[38px] border-signal/20" />
        <div className="relative max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-signal">
            Perencanaan konsumsi
          </p>
          <h1 className="mt-4 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            Meal Planner
          </h1>
          <p className="mt-4 max-w-2xl leading-7 text-brand-foreground/70">
            Susun rencana bahan pangan harian atau mingguan berdasarkan
            kombinasi rekomendasi yang masih valid.
          </p>
        </div>
      </section>

      {planning.error || source.error ? (
        <div
          role="alert"
          className="mt-5 rounded-2xl border border-destructive/25 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {planning.error ?? source.error}
        </div>
      ) : null}

      {!sourceReady ? (
        <section className="mt-5 rounded-3xl border border-signal/35 bg-signal-soft p-5 sm:p-6">
          <h2 className="text-xl font-semibold text-ink">
            Rekomendasi belum siap
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Lengkapi profil dan anggaran, lalu hasilkan rekomendasi terlebih
            dahulu.
          </p>
          <Link
            href="/dashboard/rekomendasi"
            className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-brand-foreground"
          >
            Buka rekomendasi
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </section>
      ) : (
        <>
          {stale ? (
            <section
              role="status"
              className="mt-5 rounded-2xl border border-signal/35 bg-signal-soft p-4 text-sm text-ink"
            >
              Rekomendasi sumber telah berubah. Rencana lama tetap tersimpan,
              tetapi hitung ulang rekomendasi sebelum membuat rencana baru.
            </section>
          ) : null}

          <section className="mt-5 rounded-3xl border border-line/80 bg-card p-5 sm:p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
                  Periode rencana
                </p>
                <h2 className="mt-2 text-xl font-semibold text-ink">
                  Pilih cakupan perencanaan
                </h2>
              </div>
              <div className="flex rounded-xl bg-sand p-1">
                {(["harian", "mingguan"] as PlanningPeriod[]).map(
                  (period) => (
                    <button
                      key={period}
                      type="button"
                      onClick={() => handlePeriodChange(period)}
                      className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                        plan?.period === period
                          ? "bg-brand text-brand-foreground"
                          : "text-muted-foreground"
                      }`}
                    >
                      {period === "harian" ? "Harian" : "Mingguan"}
                    </button>
                  ),
                )}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleGenerate}
                disabled={isGenerating || stale}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-brand-foreground transition-all hover:-translate-y-0.5 hover:bg-brand/90 disabled:pointer-events-none disabled:opacity-60"
              >
                {isGenerating ? (
                  <LoaderCircle
                    aria-hidden="true"
                    className="size-4 animate-spin"
                  />
                ) : (
                  <Sparkles aria-hidden="true" className="size-4" />
                )}
                Buat rencana otomatis
              </button>
              {plan ? (
                <button
                  type="button"
                  onClick={() => savePlan(clearMealPlan(plan))}
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-destructive/20 px-4 text-sm font-semibold text-destructive hover:bg-destructive/10"
                >
                  <Trash2 aria-hidden="true" className="size-4" />
                  Hapus seluruh jadwal
                </button>
              ) : null}
            </div>
          </section>

          {plan ? (
            <>
              <section className="mt-5 rounded-3xl border border-line/80 bg-card p-5 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
                      Tambah pangan
                    </p>
                    <h2 className="mt-2 text-xl font-semibold text-ink">
                      Pilih bahan dan slot konsumsi
                    </h2>
                  </div>
                  <span className="rounded-full bg-signal-soft px-3 py-1 text-xs font-semibold text-ink">
                    {currencyFormatter.format(getMealPlanTotal(plan))}
                  </span>
                </div>
                <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_180px_auto]">
                  <select
                    value={selectedFoodId}
                    onChange={(event) =>
                      setSelectedFoodId(event.target.value)
                    }
                    className="h-11 rounded-xl border border-line bg-background px-3 text-sm text-ink"
                    aria-label="Pilih pangan"
                  >
                    <option value="">Pilih pangan rekomendasi</option>
                    {source.result.recommendations.map(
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
                  <select
                    value={selectedSlot}
                    onChange={(event) =>
                      setSelectedSlot(event.target.value as MealSlot)
                    }
                    className="h-11 rounded-xl border border-line bg-background px-3 text-sm text-ink"
                    aria-label="Pilih slot konsumsi"
                  >
                    {mealSlots.map((slot) => (
                      <option key={slot} value={slot}>
                        {mealSlotLabels[slot]}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleAdd}
                    disabled={!selectedFoodId}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-brand-foreground disabled:opacity-50"
                  >
                    <Plus aria-hidden="true" className="size-4" />
                    Tambahkan
                  </button>
                </div>
              </section>

              {plan.period === "mingguan" ? (
                <section className="mt-5 flex gap-2 overflow-x-auto pb-2">
                  {plan.days.map((day) => (
                    <button
                      key={day.dayIndex}
                      type="button"
                      onClick={() =>
                        savePlan({
                          ...plan,
                          activeDayIndex: day.dayIndex,
                        })
                      }
                      className={`shrink-0 rounded-xl px-4 py-2 text-sm font-semibold ${
                        activeDayIndex === day.dayIndex
                          ? "bg-brand text-brand-foreground"
                          : "border border-line bg-card text-ink"
                      }`}
                    >
                      {day.label}
                    </button>
                  ))}
                </section>
              ) : null}

              {activeDay ? (
                <section className="mt-5 grid gap-4 lg:grid-cols-2">
                  {mealSlots.map((slot) => (
                    <article
                      key={slot}
                      className="rounded-3xl border border-line/80 bg-card p-5"
                    >
                      <div className="flex items-center justify-between">
                        <h2 className="font-semibold text-ink">
                          {mealSlotLabels[slot]}
                        </h2>
                        <span className="text-xs text-muted-foreground">
                          {activeDay.slots[slot].length} bahan
                        </span>
                      </div>
                      <div className="mt-4 space-y-3">
                        {activeDay.slots[slot].map((entry) => (
                          <div
                            key={entry.id}
                            className="rounded-2xl border border-line/70 bg-background p-4"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <p className="font-semibold text-ink">
                                  {entry.name}
                                </p>
                                <p className="mt-1 text-xs text-muted-foreground">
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
                                className="grid size-8 place-items-center rounded-lg text-destructive hover:bg-destructive/10"
                                aria-label={`Hapus ${entry.name}`}
                              >
                                <Trash2
                                  aria-hidden="true"
                                  className="size-4"
                                />
                              </button>
                            </div>
                            <div className="mt-3 grid gap-3 sm:grid-cols-2">
                              <div>
                                <label className="text-xs text-muted-foreground">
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
                                  className="mt-1 h-10 w-full rounded-xl border border-line bg-card px-3 text-sm"
                                />
                              </div>
                              <div>
                                <label className="text-xs text-muted-foreground">
                                  Ganti pangan
                                </label>
                                <select
                                  value={entry.foodId}
                                  onChange={(event) => {
                                    const recommendation =
                                      source.result.recommendations.find(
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
                                  className="mt-1 h-10 w-full rounded-xl border border-line bg-card px-3 text-sm"
                                >
                                  {source.result.recommendations.map(
                                    (recommendation) => (
                                      <option
                                        key={recommendation.item.id}
                                        value={
                                          recommendation.item.id
                                        }
                                      >
                                        {recommendation.item.name}
                                      </option>
                                    ),
                                  )}
                                </select>
                              </div>
                            </div>
                          </div>
                        ))}
                        {activeDay.slots[slot].length === 0 ? (
                          <p className="rounded-2xl border border-dashed border-line p-4 text-sm text-muted-foreground">
                            Belum ada pangan pada slot ini.
                          </p>
                        ) : null}
                      </div>
                    </article>
                  ))}
                </section>
              ) : null}

              {plan.period === "mingguan" ? (
                <section className="mt-5 flex flex-col gap-3 rounded-2xl border border-line/80 bg-card p-4 sm:flex-row sm:items-center">
                  <Copy aria-hidden="true" className="size-4 text-brand" />
                  <p className="text-sm text-muted-foreground">
                    Salin rencana hari aktif ke:
                  </p>
                  <select
                    value={copyTarget}
                    onChange={(event) =>
                      setCopyTarget(event.target.value)
                    }
                    className="h-10 rounded-xl border border-line bg-background px-3 text-sm"
                  >
                    {plan.days.map((day) => (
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
                    className="h-10 rounded-xl bg-brand px-4 text-sm font-semibold text-brand-foreground"
                  >
                    Salin
                  </button>
                </section>
              ) : null}
            </>
          ) : (
            <section className="mt-5 rounded-3xl border border-dashed border-line bg-card p-8 text-center">
              <CalendarDays
                aria-hidden="true"
                className="mx-auto size-6 text-brand"
              />
              <h2 className="mt-4 font-semibold text-ink">
                Rencana belum dibuat
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Pilih periode atau buat rencana otomatis untuk memulai.
              </p>
            </section>
          )}
        </>
      )}
    </div>
  );
}
