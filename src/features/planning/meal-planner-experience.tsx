
"use client";

import { ArrowRight, Copy, LoaderCircle, Sparkles, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { usePlanningStorage } from "@/hooks/use-planning-storage";
import { useRecommendationResult } from "@/hooks/use-recommendation-result";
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
import type { MealPlanData, MealSlot, PlanningPeriod } from "@/types/planning";

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const slotStyle: Record<MealSlot, [string, string]> = {
  sarapan: ["🌅", "bg-[#F6E3B4]"],
  "makan-siang": ["☀️", "bg-[#D5E8CD]"],
  "makan-malam": ["🌙", "bg-[#DCE1F2]"],
  camilan: ["🍪", "bg-[#F3DADF]"],
};

const card =
  "rounded-[28px] border border-[#DCE4D6] bg-white p-5 shadow-[0_14px_35px_-28px_rgba(20,51,38,.55)] sm:p-7";

const primary =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#143326] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#24543B] disabled:opacity-40";

const field =
  "mt-1 h-10 w-full rounded-xl border-2 border-[#CFDCC8] bg-white px-3 text-sm text-[#143326]";

function Mascot() {
  return (
    <svg
      viewBox="0 0 120 120"
      className="h-32 w-32 shrink-0 sm:h-44 sm:w-44"
      aria-hidden="true"
    >
      <path
        d="M22 62C20 38 38 34 44 38C48 22 74 22 78 38C90 32 102 44 98 62Z"
        fill="#fff"
      />
      <path d="M62 27C62 12 74 7 86 10C84 23 75 29 62 27Z" fill="#A9C99A" />
      <path
        d="M14 60H106C104 90 86 110 60 110C34 110 16 90 14 60Z"
        fill="#E3A72F"
      />
      <path d="M18 70H102" stroke="#F5EFE6" strokeWidth="5" />
      <circle cx="46" cy="84" r="4" fill="#143326" />
      <circle cx="74" cy="84" r="4" fill="#143326" />
      <path
        d="M50 94Q60 103 70 94"
        stroke="#143326"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Step({
  number,
  title,
  text,
}: {
  number: number;
  title: string;
  text: string;
}) {
  return (
    <div className="flex items-center gap-4">
      <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[#E3A72F] text-xl font-extrabold text-[#143326]">
        {number}
      </span>
      <div>
        <h2 className="text-xl font-bold text-[#143326]">{title}</h2>
        <p className="text-sm text-[#66776A]">{text}</p>
      </div>
    </div>
  );
}

function FoodImage({ src, name }: { src?: string; name: string }) {
  return src ? (
    <img
      src={src}
      alt={name}
      className="size-full object-contain p-1"
    />
  ) : (
    <span aria-hidden="true" className="text-3xl">
      🥬
    </span>
  );
}

export function MealPlannerExperience() {
  const planning = usePlanningStorage();
  const source = useRecommendationResult();

  const [selectedSlot, setSelectedSlot] = useState<MealSlot>("sarapan");
  const [copyTarget, setCopyTarget] = useState("1");
  const [isGenerating, setIsGenerating] = useState(false);

  if (!planning.isReady || !source.isReady) {
    return (
      <div className="grid min-h-[60vh] place-items-center text-sm text-muted-foreground">
        Memuat rencana konsumsi...
      </div>
    );
  }

  // Data rencana konsumsi yang tersimpan.
  const plan = planning.data.mealPlan;
  const activeIndex = plan?.activeDayIndex ?? 0;
  const activeDay = plan?.days.find(
    (day) => day.dayIndex === activeIndex,
  );

  // Ambil hasil rekomendasi terakhir yang disimpan pengguna.
  const saved = source.savedResult;
  const result = saved?.result ?? null;

  // Ambil alternatif yang sedang dipilih.
  const selectedAlternative =
    result?.alternatives.find(
      (item) => item.id === saved?.selectedAlternativeId,
    ) ?? null;

  // Prioritaskan bahan yang sudah diganti secara manual.
  const recommendations =
    saved?.customRecommendations ??
    selectedAlternative?.recommendations ??
    result?.recommendations ??
    [];

  const sourceReady =
    result?.status === "success" &&
    recommendations.length > 0;

  // Fingerprint mengikuti hasil rekomendasi yang disimpan.
  const fingerprint =
    result?.status === "success"
      ? result.inputFingerprint
      : "";

  // Deteksi perubahan sumber rekomendasi.
  const stale =
    plan !== null &&
    fingerprint !== "" &&
    getMealPlanSourceStale(plan, fingerprint);

  const meta = {
    fingerprint,
    recommendations,
  };

  // Ringkasan jadwal.
  const days = (plan?.days ?? []).map((day) => {
    const entries = mealSlots.flatMap(
      (slot) => day.slots[slot],
    );

    return {
      ...day,
      entries,
      filled: mealSlots.filter(
        (slot) => day.slots[slot].length > 0,
      ).length,
      cost: entries.reduce(
        (sum, entry) => sum + entry.estimatedCost,
        0,
      ),
    };
  });

  const allEntries = days.flatMap((day) => day.entries);

  const filledSlots = days.reduce(
    (sum, day) => sum + day.filled,
    0,
  );

  const plannedDays = days.filter(
    (day) => day.filled > 0,
  ).length;

  const categories = Array.from(
    new Set(allEntries.map((entry) => entry.category)),
  ).map((category) => {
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
  });

  // Gambar diambil dari rekomendasi terbaru.
  function imageOf(foodId: string) {
    const item = recommendations.find(
      (entry) => entry.item.id === foodId,
    )?.item;

    return (item as { image?: string } | undefined)?.image;
  }

  function savePlan(next: MealPlanData) {
    planning.saveSection("mealPlan", next);
  }

  // Membuat atau memperbarui jadwal dari rekomendasi tersimpan.
  function handleGenerate() {
    if (!sourceReady) return;

    setIsGenerating(true);

    window.setTimeout(() => {
      savePlan(
        createAutomaticMealPlan(
          plan?.period ?? "mingguan",
          meta,
        ),
      );

      setIsGenerating(false);
    }, 220);
  }

  function handleAdd(foodId: string) {
    const recommendation = recommendations.find(
      (item) => item.item.id === foodId,
    );

    if (!sourceReady || !recommendation) return;

    const current = plan ?? createEmptyMealPlan("mingguan", meta);

    const entry = createMealEntryFromRecommendation(
      recommendation,
      recommendation.quantity,
    );

    savePlan(
      addMealEntry(
        current,
        activeIndex,
        selectedSlot,
        entry,
      ),
    );
  }

  const targets = days.filter(
    (day) => day.dayIndex !== activeIndex,
  );

  const target =
    targets.find(
      (day) => String(day.dayIndex) === copyTarget,
    ) ?? targets[0];

  const guide = !sourceReady
    ? "Buat rekomendasi pangan dulu, ya."
    : !plan
      ? "Mulai dari langkah 1. Aku bisa susunkan jadwal otomatis!"
      : filledSlots === 0
        ? "Jadwal masih kosong. Pilih hari, lalu tambahkan makanan."
        : `Hebat! Sudah ${plannedDays} hari terencana.`;

  return (
    <div className="mx-auto w-full max-w-[1100px] space-y-7 pb-10">
      <section className="flex flex-col items-center gap-5 rounded-[32px] border-b-8 border-[#E3A72F] bg-[#143326] bg-[radial-gradient(rgba(245,239,230,.13)_1.5px,transparent_1.5px)] bg-[length:22px_22px] p-7 text-white sm:flex-row sm:justify-between sm:p-10">
        <div>
          <h1 className="text-3xl font-extrabold sm:text-4xl">
            Meal Planner
          </h1>
          <p className="mt-3 max-w-lg text-sm leading-7 text-[#DCE9D8]">
            Rencanakan makan keluarga, atur bahan, dan pantau perkiraan biayanya.
          </p>
          <p
            role="status"
            className="mt-4 inline-block rounded-2xl bg-[#F5EFE6] px-5 py-3 text-sm font-bold text-[#143326]"
          >
            💬 {guide}
          </p>
        </div>
        <Mascot />
      </section>

      {planning.error ? (
        <div
          role="alert"
          className="rounded-2xl bg-destructive/10 p-4 text-sm text-destructive"
        >
          {planning.error}
        </div>
      ) : null}

      {!sourceReady ? (
        <section className={`${card} text-center`}>
          <span aria-hidden="true" className="text-5xl">
            🧺
          </span>
          <h2 className="mt-3 text-xl font-bold text-[#143326]">
            Rekomendasi belum tersedia
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#66776A]">
            Lengkapi profil dan anggaran, lalu hasilkan rekomendasi pangan
            untuk memakai Meal Planner.
          </p>
          <Link
            href="/dashboard/rekomendasi"
            className={`${primary} mt-4`}
          >
            Buka rekomendasi
            <ArrowRight className="size-4" />
          </Link>
        </section>
      ) : (
        <>
          {stale ? (
            <p
              role="status"
              className="rounded-2xl bg-[#F6E3B4] p-4 text-sm text-[#143326]"
            >
              ⚠️ Rekomendasi pangan telah berubah. Jadwal lama masih
              tersimpan. Klik &quot;Perbarui rencana otomatis&quot; untuk
              menyusun jadwal menggunakan rekomendasi terbaru.
            </p>
          ) : null}

          <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              [
                "💰",
                "Estimasi biaya",
                rupiah.format(plan ? getMealPlanTotal(plan) : 0),
              ],
              ["🥕", "Total bahan", `${allEntries.length} bahan`],
              [
                "🍽️",
                "Waktu makan terisi",
                `${filledSlots} dari ${days.length * mealSlots.length}`,
              ],
              [
                "🗓️",
                "Hari terencana",
                `${plannedDays} dari ${days.length}`,
              ],
            ].map(([icon, label, value]) => (
              <div
                key={label}
                className="rounded-3xl border-b-4 border-[#1F5138] bg-white p-4 shadow-sm"
              >
                <span aria-hidden="true" className="text-3xl">
                  {icon}
                </span>
                <p className="mt-2 text-xs text-[#66776A]">
                  {label}
                </p>
                <p className="break-words text-lg font-extrabold text-[#143326]">
                  {value}
                </p>
              </div>
            ))}
          </section>

          <section className={card}>
            <Step
              number={1}
              title="Buat jadwal"
              text="Mengganti periode akan memulai jadwal kosong."
            />

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <div className="flex rounded-2xl bg-[#E3EEDE] p-1">
                {(["harian", "mingguan"] as PlanningPeriod[]).map(
                  (period) => (
                    <button
                      key={period}
                      type="button"
                      aria-pressed={plan?.period === period}
                      onClick={() =>
                        savePlan(createEmptyMealPlan(period, meta))
                      }
                      className={`rounded-xl px-5 py-2.5 text-sm font-bold ${plan?.period === period
                          ? "bg-[#143326] text-white"
                          : "text-[#143326]"
                        }`}
                    >
                      {period === "harian" ? "Harian" : "Mingguan"}
                    </button>
                  ),
                )}
              </div>

              <button
                type="button"
                onClick={handleGenerate}
                disabled={isGenerating}
                className={primary}
              >
                {isGenerating ? (
                  <LoaderCircle className="size-4 animate-spin" />
                ) : (
                  <Sparkles className="size-4" />
                )}

                {isGenerating
                  ? "Menyusun..."
                  : stale
                    ? "Perbarui rencana otomatis"
                    : "Buat rencana otomatis"}
              </button>

              {plan ? (
                <button
                  type="button"
                  onClick={() => savePlan(clearMealPlan(plan))}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl border-2 border-[#EAD6D3] px-4 text-sm font-bold text-[#A45D55]"
                >
                  <Trash2 className="size-4" />
                  Hapus jadwal
                </button>
              ) : null}
            </div>
          </section>

          {plan && activeDay ? (
            <>
              <section className={card}>
                <Step
                  number={2}
                  title="Pilih hari"
                  text="Tiap kotak menunjukkan isi dan biaya hari itu."
                />

                <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
                  {days.map((day) => (
                    <button
                      key={day.dayIndex}
                      type="button"
                      aria-pressed={day.dayIndex === activeIndex}
                      onClick={() =>
                        savePlan({
                          ...plan,
                          activeDayIndex: day.dayIndex,
                        })
                      }
                      className={`rounded-2xl border-2 p-3 text-center text-[#143326] transition hover:-translate-y-1 ${day.dayIndex === activeIndex
                          ? "border-[#1F5138] bg-[#E3EEDE] shadow-md"
                          : "border-[#E8EDE3] bg-white"
                        }`}
                    >
                      <span className="block text-sm font-bold">
                        {day.label}
                      </span>
                      <span className="mt-2 flex justify-center gap-1">
                        {mealSlots.map((slot) => (
                          <span
                            key={slot}
                            className={`size-2.5 rounded-full ${day.slots[slot].length
                                ? "bg-[#1F5138]"
                                : "bg-[#D8DED3]"
                              }`}
                          />
                        ))}
                      </span>
                      <span className="mt-2 block text-xs">
                        {day.filled}/4 terisi
                      </span>
                      <span className="block text-xs font-bold">
                        {rupiah.format(day.cost)}
                      </span>
                    </button>
                  ))}
                </div>

                {plan.period === "mingguan" && target ? (
                  <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-[#143326]">
                    <label htmlFor="copy-day" className="font-bold">
                      Salin {activeDay.label} ke
                    </label>
                    <select
                      id="copy-day"
                      value={target.dayIndex}
                      onChange={(event) =>
                        setCopyTarget(event.target.value)
                      }
                      className="h-10 rounded-xl border-2 border-[#CFDCC8] bg-white px-3"
                    >
                      {targets.map((day) => (
                        <option key={day.dayIndex} value={day.dayIndex}>
                          {day.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        savePlan(
                          copyPlanDay(
                            plan,
                            activeIndex,
                            target.dayIndex,
                          ),
                        )
                      }
                      className={primary}
                    >
                      <Copy className="size-4" />
                      Salin
                    </button>
                  </div>
                ) : null}
              </section>

              <section className={card}>
                <Step
                  number={3}
                  title={`Isi menu ${activeDay.label}`}
                  text="Pilih waktu makan, lalu ketuk bahan untuk menambahkannya."
                />

                <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {mealSlots.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      aria-pressed={selectedSlot === slot}
                      onClick={() => setSelectedSlot(slot)}
                      className={`rounded-2xl border-2 p-3 text-sm font-bold text-[#143326] ${slotStyle[slot][1]
                        } ${selectedSlot === slot
                          ? "border-[#143326] shadow-md"
                          : "border-transparent opacity-70"
                        }`}
                    >
                      {slotStyle[slot][0]} {mealSlotLabels[slot]}
                    </button>
                  ))}
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                  {recommendations.map(({ item }) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleAdd(item.id)}
                      className="rounded-3xl border border-[#DCE4D6] bg-[#F7F4EC] p-3 text-center text-[#143326] transition hover:-translate-y-1 hover:border-[#1F5138] hover:shadow-md"
                    >
                      <span className="flex h-20 items-center justify-center">
                        <FoodImage
                          src={imageOf(item.id)}
                          name={item.name}
                        />
                      </span>
                      <span className="block text-sm font-bold">
                        {item.name}
                      </span>
                      <span className="block text-xs text-[#66776A]">
                        {rupiah.format(item.estimatedPricePerUnit)} /{" "}
                        {item.unit}
                      </span>
                      <span className="mt-2 block rounded-lg bg-[#143326] py-1.5 text-xs font-bold text-white">
                        + Tambah
                      </span>
                    </button>
                  ))}
                </div>
              </section>

              <section className="grid gap-4 lg:grid-cols-2">
                {mealSlots.map((slot) => {
                  const entries = activeDay.slots[slot];

                  return (
                    <article
                      key={slot}
                      className="overflow-hidden rounded-[28px] border border-[#DCE4D6] bg-white"
                    >
                      <div
                        className={`flex items-center justify-between gap-2 p-4 text-[#143326] ${slotStyle[slot][1]}`}
                      >
                        <h3 className="font-bold">
                          {slotStyle[slot][0]} {mealSlotLabels[slot]}
                        </h3>
                        <b className="text-sm">
                          {rupiah.format(
                            entries.reduce(
                              (sum, entry) => sum + entry.estimatedCost,
                              0,
                            ),
                          )}
                        </b>
                      </div>

                      <div className="space-y-3 p-4">
                        {entries.length === 0 ? (
                          <p className="rounded-2xl border-2 border-dashed border-[#DCE4D6] p-5 text-center text-sm text-[#66776A]">
                            Belum ada makanan.
                          </p>
                        ) : null}

                        {entries.map((entry) => (
                          <div
                            key={entry.id}
                            className="rounded-2xl bg-[#F7F4EC] p-3 text-[#143326]"
                          >
                            <div className="flex items-center gap-3">
                              <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-white">
                                <FoodImage
                                  src={imageOf(entry.foodId)}
                                  name={entry.name}
                                />
                              </span>

                              <span className="min-w-0 flex-1">
                                <b className="block truncate text-sm">
                                  {entry.name}
                                </b>
                                <span className="text-xs">
                                  {rupiah.format(entry.estimatedCost)}
                                </span>
                              </span>

                              <button
                                type="button"
                                aria-label={`Hapus ${entry.name}`}
                                onClick={() =>
                                  savePlan(
                                    removeMealEntry(
                                      plan,
                                      activeIndex,
                                      slot,
                                      entry.id,
                                    ),
                                  )
                                }
                                className="grid size-9 place-items-center rounded-lg text-[#A45D55] hover:bg-white"
                              >
                                <Trash2 className="size-4" />
                              </button>
                            </div>

                            <div className="mt-3 grid grid-cols-2 gap-2 text-xs font-bold">
                              <label>
                                Jumlah ({entry.unit})
                                <input
                                  type="number"
                                  min={1}
                                  step={1}
                                  value={entry.quantity}
                                  onChange={(event) =>
                                    savePlan(
                                      updateMealEntry(
                                        plan,
                                        activeIndex,
                                        slot,
                                        entry.id,
                                        {
                                          quantity: Math.max(
                                            1,
                                            Math.round(
                                              Number(event.target.value) || 1,
                                            ),
                                          ),
                                        },
                                      ),
                                    )
                                  }
                                  className={field}
                                />
                              </label>

                              <label>
                                Ganti bahan
                                <select
                                  value={entry.foodId}
                                  className={field}
                                  onChange={(event) => {
                                    const next = recommendations.find(
                                      (item) =>
                                        item.item.id === event.target.value,
                                    );

                                    if (next) {
                                      savePlan(
                                        replaceMealEntry(
                                          plan,
                                          activeIndex,
                                          slot,
                                          entry.id,
                                          next,
                                        ),
                                      );
                                    }
                                  }}
                                >
                                  {recommendations.map(({ item }) => (
                                    <option key={item.id} value={item.id}>
                                      {item.name}
                                    </option>
                                  ))}
                                </select>
                              </label>
                            </div>
                          </div>
                        ))}
                      </div>
                    </article>
                  );
                })}
              </section>

              {categories.length > 0 ? (
                <section className="rounded-[28px] bg-[#143326] p-6 text-white">
                  <h2 className="text-xl font-bold">
                    Komposisi bahan seluruh jadwal
                  </h2>

                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    {categories.map((item) => (
                      <div
                        key={item.category}
                        className="rounded-2xl bg-[#F5EFE6] p-4 text-[#143326]"
                      >
                        <p className="text-sm font-bold capitalize">
                          {String(item.category).replaceAll("-", " ")}
                        </p>
                        <p className="text-2xl font-extrabold">
                          {item.count} bahan
                        </p>
                        <p className="text-xs">
                          {rupiah.format(item.cost)}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}
            </>
          ) : (
            <section className={`${card} text-center`}>
              <span aria-hidden="true" className="text-5xl">
                🗓️
              </span>
              <h2 className="mt-3 text-lg font-bold text-[#143326]">
                Rencana konsumsi belum dibuat
              </h2>
              <p className="mt-1 text-sm text-[#66776A]">
                Buat otomatis di langkah 1, atau susun sendiri.
              </p>
              <button
                type="button"
                onClick={() =>
                  savePlan(createEmptyMealPlan("mingguan", meta))
                }
                className={`${primary} mt-4`}
              >
                Mulai menyusun jadwal
              </button>
            </section>
          )}
        </>
      )}
    </div>
  );
}
