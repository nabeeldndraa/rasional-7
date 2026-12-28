"use client";

import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  ShoppingCart,
  MapPin,
  Sparkles,
  UsersRound,
  UtensilsCrossed,
  Wallet,
  TrendingUp,
  PiggyBank,
  Percent,
} from "lucide-react";
import Link from "next/link";
import type { DemoUser } from "@/features/auth/types";
import { DashboardSummaryCard } from "@/components/dashboard/dashboard-summary-card";
import { useRecommendationResult } from "@/hooks/use-recommendation-result";
import { useRecommendationHistory } from "@/hooks/use-recommendation-history";
import { createRecommendationFingerprint } from "@/lib/recommendation/normalizer";
import { locationProvinces } from "@/data/locations";
import { useHouseholdStorage } from "@/hooks/use-household-storage";
import { usePlanningStorage } from "@/hooks/use-planning-storage";
import { getHouseholdCompleteness } from "@/lib/household-storage";
import { calculateBudgetAnalytics } from "@/lib/budget-analytics";
import type { DashboardSummary } from "@/types/dashboard";

const periodLabels = {
  harian: "Harian",
  mingguan: "Mingguan",
  bulanan: "Bulanan",
} as const;

const currencyFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const categoryColors: Record<string, string> = {
  "makanan-pokok": "bg-emerald-500",
  "protein-hewani": "bg-amber-500",
  "protein-nabati": "bg-teal-500",
  sayuran: "bg-blue-500",
  "sayur-buah": "bg-blue-500",
  "buah-buahan": "bg-violet-500",
  "bahan-tambahan": "bg-orange-500",
};

export function DashboardOverview({ user }: { user: DemoUser }) {
  const {
    data,
    isReady,
    error: householdError,
  } = useHouseholdStorage();

  const {
    data: planningData,
    isReady: planningReady,
    error: planningError,
  } = usePlanningStorage();

  const {
    savedResult,
    isReady: recommendationReady,
  } = useRecommendationResult();

  const history = useRecommendationHistory();

  const completeness = getHouseholdCompleteness(data);

  const province = locationProvinces.find(
    (item) => item.id === data.location?.province,
  );

  const city = province?.cities.find(
    (item) => item.id === data.location?.cityId,
  );

  const locationLabel = city
    ? `${city.label}, ${province?.label ?? ""}`
    : "Belum diisi";

  const analytics = calculateBudgetAnalytics(
    data.budget,
    planningData.mealPlan,
    planningData.shoppingList,
  );

  const savedRecommendation = savedResult?.result ?? null;

  const currentRecommendationFingerprint = savedResult
    ? createRecommendationFingerprint(
      data,
      savedResult.preferenceOverride ?? undefined,
      savedResult.result.mode,
      JSON.stringify(history.history.entries.slice(-12)),
    )
    : null;

  const recommendationIsStale =
    savedRecommendation !== null &&
    savedRecommendation.inputFingerprint !==
    currentRecommendationFingerprint;

  const selectedAlternative =
    savedRecommendation?.alternatives.find(
      (alternative) =>
        alternative.id === savedResult?.selectedAlternativeId,
    ) ?? null;

  const dashboardRecommendations = savedResult
    ? savedResult.customRecommendations ??
    selectedAlternative?.recommendations ??
    savedRecommendation?.recommendations ??
    []
    : [];

  const recommendationTotal = dashboardRecommendations.reduce(
    (total, item) => total + item.estimatedCost,
    0,
  );

  const recommendationDailyBudget =
    savedRecommendation?.normalizedInput?.dailyBudget ?? 0;

  const recommendationRemaining = Math.max(
    0,
    recommendationDailyBudget - recommendationTotal,
  );

  const recommendationCategories = [
    { id: "makanan-pokok", label: "Makanan pokok" },
    { id: "protein-hewani", label: "Protein hewani" },
    { id: "protein-nabati", label: "Protein nabati" },
    { id: "sayur-buah", label: "Sayur dan buah" },
    { id: "bahan-tambahan", label: "Bahan tambahan" },
  ].map((category) => {
    const items = dashboardRecommendations.filter(
      (item) => item.item.budgetCategory === category.id,
    );

    const cost = items.reduce(
      (total, item) => total + item.estimatedCost,
      0,
    );

    return {
      ...category,
      cost,
      percentage:
        recommendationTotal > 0
          ? (cost / recommendationTotal) * 100
          : 0,
    };
  });

  const summaryItems: DashboardSummary[] = [
    {
      label: "Nama kepala rumah tangga",
      value: data.profile?.headName ?? "Belum diisi",
      helper: data.profile
        ? "Data profil rumah tangga"
        : "Lengkapi profil untuk mulai",
      icon: "family",
      sourceLabel: data.profile ? "Data pengguna" : "Belum diisi",
    },
    {
      label: "Jumlah anggota keluarga",
      value: data.profile
        ? `${data.profile.members.length} orang`
        : "Belum diisi",
      helper: data.profile
        ? "Dihitung dari anggota yang disimpan"
        : "Tambahkan anggota keluarga",
      icon: "family",
      sourceLabel: data.profile ? "Data pengguna" : "Belum diisi",
    },
    {
      label: "Lokasi rumah tangga",
      value: locationLabel,
      helper: data.location
        ? "Provinsi dan kabupaten/kota yang dipilih"
        : "Pilih lokasi rumah tangga",
      icon: "location",
      sourceLabel: data.location ? "Data pengguna" : "Belum diisi",
    },
    {
      label: "Periode anggaran",
      value: data.budget
        ? periodLabels[data.budget.period]
        : "Belum diisi",
      helper: data.budget
        ? "Periode pengelolaan anggaran"
        : "Pilih periode anggaran",
      icon: "period",
      sourceLabel: data.budget ? "Data pengguna" : "Belum diisi",
    },
    {
      label: "Status kelengkapan",
      value:
        completeness.status === "lengkap"
          ? "Lengkap"
          : completeness.status === "sebagian"
            ? "Sebagian"
            : "Belum diisi",
      helper: `${completeness.completedSections}/${completeness.totalSections} bagian terisi`,
      icon: "status",
      sourceLabel: "Status data",
    },
  ];

  if (!isReady || !planningReady || !recommendationReady) {
    return (
      <div className="grid min-h-[60vh] place-items-center text-sm text-muted-foreground">
        Memuat data dashboard...
      </div>
    );
  }

  const budgetCards = [
    {
      title: "Total anggaran pangan",
      value: currencyFormatter.format(analytics.totalBudget),
      description: data.budget
        ? `Anggaran ${periodLabels[data.budget.period].toLowerCase()} rumah tangga`
        : "Anggaran belum diatur",
      icon: Wallet,
      iconStyle: "bg-brand-soft text-brand",
    },
    {
      title: "Estimasi pengeluaran",
      value: currencyFormatter.format(analytics.shoppingCost),
      description: planningData.shoppingList
        ? "Berdasarkan daftar belanja"
        : "Belum ada daftar belanja",
      icon: TrendingUp,
      iconStyle: "bg-signal-soft text-ink",
    },
    {
      title: "Sisa anggaran",
      value: currencyFormatter.format(analytics.remainingBudget),
      description:
        analytics.remainingBudget < 0
          ? "Pengeluaran melebihi anggaran"
          : "Anggaran yang masih tersedia",
      icon: PiggyBank,
      iconStyle:
        analytics.remainingBudget < 0
          ? "bg-destructive/10 text-destructive"
          : "bg-brand-soft text-brand",
    },
    {
      title: "Penggunaan anggaran",
      value: `${analytics.usedPercentage.toFixed(1)}%`,
      description: "Persentase dari total anggaran",
      icon: Percent,
      iconStyle: "bg-signal-soft text-ink",
    },
  ];

  const progressWidth = Math.min(
    Math.max(analytics.usedPercentage, 0),
    100,
  );

  return (
    <div className="mx-auto w-full max-w-[1100px]">
      <section className="relative overflow-hidden rounded-[2rem] bg-ink px-6 py-8 text-brand-foreground sm:px-8 sm:py-10">
        <div className="absolute -right-16 -top-20 size-64 rounded-full border-[38px] border-signal/20" />
        <div className="relative max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-signal">
            Dashboard rumah tangga
          </p>
          <h1 className="mt-4 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            Selamat datang, {user.name}.
          </h1>
          <p className="mt-4 max-w-xl leading-7 text-brand-foreground/70">
            Pantau anggaran, estimasi pengeluaran, dan perencanaan
            konsumsi pangan rumah tangga Anda.
          </p>
        </div>
      </section>

      {householdError || planningError ? (
        <div
          role="alert"
          className="mt-5 rounded-2xl border border-destructive/25 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {householdError || planningError}
        </div>
      ) : null}

      {completeness.status !== "lengkap" ? (
        <section className="mt-5 flex flex-col gap-4 rounded-3xl border border-signal/35 bg-signal-soft p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-signal text-ink">
              <Sparkles aria-hidden="true" className="size-4" />
            </span>
            <div>
              <h2 className="font-semibold text-ink">
                {completeness.status === "belum-diisi"
                  ? "Profil rumah tangga belum dilengkapi"
                  : "Beberapa data rumah tangga belum lengkap"}
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Isi profil, lokasi, dan anggaran agar ringkasan
                dashboard menampilkan data rumah tangga Anda.
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/profil-rumah-tangga"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-brand-foreground transition-all hover:-translate-y-0.5 hover:bg-brand/90"
          >
            Lengkapi profil
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </section>
      ) : (
        <section className="mt-5 flex items-center gap-3 rounded-3xl border border-brand/25 bg-brand-soft p-5">
          <CheckCircle2 aria-hidden="true" className="size-5 text-brand" />
          <p className="text-sm font-medium text-ink">
            Profil, lokasi, dan anggaran rumah tangga telah lengkap.
          </p>
        </section>
      )}

      {/* Ringkasan anggaran */}
      <section className="mt-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
            Ringkasan keuangan
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
            Anggaran pangan rumah tangga
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Ringkasan berdasarkan anggaran dan data perencanaan yang tersimpan.
          </p>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {budgetCards.map((item) => {
            const Icon = item.icon;

            return (
              <article
                key={item.title}
                className="rounded-3xl border border-line/80 bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-brand/30"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-medium text-muted-foreground">
                    {item.title}
                  </p>
                  <span
                    className={`grid size-10 shrink-0 place-items-center rounded-xl ${item.iconStyle}`}
                  >
                    <Icon aria-hidden="true" className="size-4" />
                  </span>
                </div>

                <p className="mt-5 break-words text-2xl font-semibold tracking-tight text-ink">
                  {item.value}
                </p>
                <p className="mt-2 text-xs leading-5 text-muted-foreground">
                  {item.description}
                </p>

                {item.title === "Penggunaan anggaran" ? (
                  <div
                    className="mt-4 h-2 overflow-hidden rounded-full bg-line"
                    role="progressbar"
                    aria-label="Persentase penggunaan anggaran"
                    aria-valuenow={Math.min(
                      Math.max(analytics.usedPercentage, 0),
                      100,
                    )}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className={`h-full rounded-full transition-all ${analytics.overBudget
                        ? "bg-destructive"
                        : "bg-brand"
                        }`}
                      style={{ width: `${progressWidth}%` }}
                    />
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>

        {analytics.overBudget ? (
          <div className="mt-4 rounded-2xl border border-destructive/25 bg-destructive/10 p-4 text-sm text-destructive">
            Estimasi pengeluaran telah melebihi total anggaran sebesar{" "}
            <strong>
              {currencyFormatter.format(
                Math.abs(analytics.remainingBudget),
              )}
            </strong>
            .
          </div>
        ) : null}
      </section>

      {/* Ringkasan rumah tangga */}
      <section className="mt-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
            Ringkasan rumah tangga
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
            Kondisi saat ini
          </h2>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {summaryItems.map((item) => (
            <DashboardSummaryCard key={item.label} item={item} />
          ))}
        </div>
      </section>

      {/* Alokasi kelompok pangan */}
      <section className="mt-8 grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
        <article className="rounded-3xl border border-line/80 bg-card p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
                Alokasi anggaran
              </p>
              <h2 className="mt-2 text-xl font-semibold text-ink">
                Pengeluaran per kelompok pangan
              </h2>
            </div>
            <span className="grid size-10 place-items-center rounded-xl bg-signal-soft text-ink">
              <CalendarDays aria-hidden="true" className="size-4" />
            </span>
          </div>

          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Distribusi estimasi biaya berdasarkan kelompok pangan
            dalam Meal Planner.
          </p>

          {analytics.plannerCost > 0 ? (
            <>
              <div className="mt-6 flex h-4 overflow-hidden rounded-full bg-line">
                {analytics.categoryBreakdown.map((item) =>
                  item.cost > 0 ? (
                    <div
                      key={item.category}
                      className={`${categoryColors[item.category]} transition-all`}
                      style={{ width: `${item.percentage}%` }}
                      title={`${item.label}: ${currencyFormatter.format(item.cost)}`}
                    />
                  ) : null,
                )}
              </div>

              <div className="mt-6 space-y-5">
                {analytics.categoryBreakdown
                  .filter((item) => item.cost > 0)
                  .sort((a, b) => b.cost - a.cost)
                  .map((item) => (
                    <div key={item.category}>
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            className={`size-3 shrink-0 rounded-sm ${categoryColors[item.category]}`}
                          />
                          <span className="truncate text-sm font-medium text-ink">
                            {item.label}
                          </span>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="text-sm font-semibold text-ink">
                            {currencyFormatter.format(item.cost)}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {item.percentage.toFixed(1)}%
                          </p>
                        </div>
                      </div>

                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-line">
                        <div
                          className={`h-full rounded-full ${categoryColors[item.category]}`}
                          style={{
                            width: `${item.percentage}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-line pt-4">
                <span className="text-sm font-medium text-muted-foreground">
                  Total estimasi Meal Planner
                </span>
                <span className="text-base font-semibold text-ink">
                  {currencyFormatter.format(analytics.plannerCost)}
                </span>
              </div>
            </>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-line p-6 text-center">
              <UtensilsCrossed
                aria-hidden="true"
                className="mx-auto size-8 text-muted-foreground"
              />
              <p className="mt-3 text-sm font-semibold text-ink">
                Belum ada alokasi kelompok pangan
              </p>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                Tambahkan bahan pangan ke Meal Planner untuk
                melihat distribusi estimasi pengeluaran.
              </p>
              <Link
                href="/dashboard/meal-planner"
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline"
              >
                Buka Meal Planner
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          )}
        </article>


        {/* Rekomendasi keranjang pangan */}
        <article className="rounded-3xl border border-line/80 bg-card p-5 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
                Rekomendasi keranjang pangan
              </p>
              <h2 className="mt-2 text-xl font-semibold text-ink">
                Pilihan pangan rumah tangga
              </h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                Berdasarkan hasil perhitungan sistem rekomendasi terakhir.
              </p>
            </div>

            <Link
              href="/dashboard/rekomendasi"
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border border-line px-4 text-sm font-semibold text-brand hover:bg-brand-soft"
            >
              Buka rekomendasi
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>

          {recommendationIsStale ? (
            <div className="mt-5 rounded-2xl border border-signal/35 bg-signal-soft p-4 text-sm text-ink">
              Data rumah tangga atau preferensi telah berubah.
              Hitung ulang rekomendasi untuk mendapatkan hasil terbaru.
            </div>
          ) : savedRecommendation?.status === "success" ? (
            <>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-brand-soft p-4">
                  <p className="text-xs text-muted-foreground">
                    Estimasi keranjang
                  </p>
                  <p className="mt-2 text-lg font-semibold text-ink">
                    {currencyFormatter.format(recommendationTotal)}
                  </p>
                </div>
                <div className="rounded-2xl bg-signal-soft p-4">
                  <p className="text-xs text-muted-foreground">
                    Sisa anggaran harian
                  </p>
                  <p className="mt-2 text-lg font-semibold text-ink">
                    {currencyFormatter.format(recommendationRemaining)}
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                {dashboardRecommendations.slice(0, 5).map((entry) => (
                  <div
                    key={entry.item.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-line/70 p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">
                        {entry.item.name}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {entry.quantity} {entry.item.unit}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-semibold text-ink">
                      {currencyFormatter.format(entry.estimatedCost)}
                    </p>
                  </div>
                ))}
              </div>

              {dashboardRecommendations.length > 5 ? (
                <p className="mt-3 text-xs text-muted-foreground">
                  +{dashboardRecommendations.length - 5} pilihan pangan lainnya.
                </p>
              ) : null}

              <p className="mt-4 text-xs text-muted-foreground">
                Mode rekomendasi: {savedRecommendation.mode === "ekonomis"
                  ? "Ekonomis"
                  : "Variatif"}
                {" · "}
                Data harga merupakan simulasi lokal.
              </p>
            </>
          ) : (
            <div className="mt-5 rounded-2xl border border-dashed border-line p-6 text-center">
              <UtensilsCrossed
                aria-hidden="true"
                className="mx-auto size-8 text-muted-foreground"
              />
              <p className="mt-3 text-sm font-semibold text-ink">
                Belum ada rekomendasi pangan
              </p>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                Hasil rekomendasi akan muncul di sini setelah
                Anda menjalankan sistem rekomendasi.
              </p>
              <Link
                href="/dashboard/rekomendasi"
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline"
              >
                Hasilkan rekomendasi
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          )}
        </article>
      </section>


      {/* Insight rumah tangga */}
      <section className="mt-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
            Insight rumah tangga
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
            Hal yang perlu diperhatikan
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Informasi berdasarkan data anggaran dan rekomendasi yang tersimpan.
          </p>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <article className="rounded-3xl border border-line/80 bg-card p-5">
            <Wallet className="size-5 text-brand" />
            <h3 className="mt-4 font-semibold text-ink">
              Kondisi anggaran
            </h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {analytics.overBudget
                ? "Estimasi belanja telah melampaui anggaran. Perlu penyesuaian pengeluaran."
                : analytics.usedPercentage > 0
                  ? `Sekitar ${analytics.usedPercentage.toFixed(1)}% anggaran telah digunakan berdasarkan daftar belanja.`
                  : "Belum ada pengeluaran yang tercatat dalam daftar belanja."}
            </p>
          </article>

          <article className="rounded-3xl border border-line/80 bg-card p-5">
            <UsersRound className="size-5 text-brand" />
            <h3 className="mt-4 font-semibold text-ink">
              Kebutuhan rumah tangga
            </h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {data.profile
                ? `${data.profile.members.length} anggota keluarga menjadi dasar penyusunan rekomendasi pangan.`
                : "Lengkapi profil anggota keluarga agar kebutuhan rumah tangga dapat dianalisis."}
            </p>
          </article>

          <article className="rounded-3xl border border-line/80 bg-card p-5">
            <Sparkles className="size-5 text-brand" />
            <h3 className="mt-4 font-semibold text-ink">
              Komposisi pangan
            </h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {savedRecommendation && !recommendationIsStale
                ? `${dashboardRecommendations.length} pilihan pangan telah disusun berdasarkan hasil rekomendasi.`
                : "Hasil rekomendasi diperlukan untuk menganalisis komposisi pangan rumah tangga."}
            </p>
          </article>
        </div>
      </section>


      {/* Ringkasan analisis rekomendasi */}
      <section className="mt-8 rounded-3xl border border-line/80 bg-card p-5 sm:p-6">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
          Ringkasan analisis
        </p>
        <h2 className="mt-2 text-2xl font-semibold text-ink">
          Distribusi anggaran keranjang pangan
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Distribusi estimasi biaya setiap kelompok pangan dari hasil rekomendasi terakhir.
        </p>

        {savedRecommendation?.status === "success" &&
          !recommendationIsStale &&
          recommendationTotal > 0 ? (
          <div className="mt-6 space-y-5">
            <div className="flex h-4 overflow-hidden rounded-full bg-line">
              {recommendationCategories.map((category) =>
                category.cost > 0 ? (
                  <div
                    key={category.id}
                    className={`${categoryColors[category.id] ?? "bg-brand"} transition-all`}
                    style={{ width: `${category.percentage}%` }}
                    title={`${category.label}: ${currencyFormatter.format(category.cost)}`}
                  />
                ) : null,
              )}
            </div>

            {recommendationCategories
              .filter((category) => category.cost > 0)
              .map((category) => (
                <div key={category.id}>
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="font-medium text-ink">
                      {category.label}
                    </span>
                    <span className="text-right text-muted-foreground">
                      {currencyFormatter.format(category.cost)} ·{" "}
                      {category.percentage.toFixed(1)}%
                    </span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-line">
                    <div
                      className={`${categoryColors[category.id] ?? "bg-brand"} h-full rounded-full`}
                      style={{ width: `${category.percentage}%` }}
                    />
                  </div>
                </div>
              ))}

            <div className="border-t border-line pt-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-muted-foreground">
                  Total estimasi keranjang
                </span>
                <span className="font-semibold text-ink">
                  {currencyFormatter.format(recommendationTotal)}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <p className="mt-5 rounded-2xl border border-dashed border-line p-5 text-center text-sm text-muted-foreground">
            Belum tersedia data untuk analisis rekomendasi.
          </p>
        )}
      </section>


      {/* Dampak yang diharapkan */}
      <section className="mt-8 rounded-3xl border border-line/80 bg-card p-5 sm:p-6">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
          Dampak yang diharapkan
        </p>
        <h2 className="mt-2 text-2xl font-semibold text-ink">
          Pengelolaan pangan yang lebih terarah
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Sistem dirancang untuk membantu rumah tangga mengambil keputusan
          konsumsi pangan dengan mempertimbangkan keterbatasan anggaran.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[
            {
              title: "Efisiensi anggaran",
              description:
                "Membantu menyusun pilihan pangan sesuai batas anggaran rumah tangga.",
              icon: Wallet,
            },
            {
              title: "Keberagaman pangan",
              description:
                "Mendorong pertimbangan beberapa kelompok pangan dalam keranjang rekomendasi.",
              icon: UtensilsCrossed,
            },
            {
              title: "Keputusan adaptif",
              description:
                "Menyesuaikan rekomendasi dengan profil, preferensi, lokasi, dan anggaran rumah tangga.",
              icon: Sparkles,
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <article
                key={item.title}
                className="rounded-2xl bg-brand-soft/60 p-4"
              >
                <Icon className="size-5 text-brand" />
                <h3 className="mt-3 font-semibold text-ink">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {item.description}
                </p>
              </article>
            );
          })}
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          Dampak di atas merupakan tujuan yang diharapkan dari penggunaan sistem,
          bukan hasil pengukuran dampak aktual.
        </p>
      </section>

      {/* Navigasi fitur */}
      <section className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            title: "Profil",
            href: "/dashboard/profil-rumah-tangga",
            icon: UsersRound,
          },
          { title: "Lokasi", href: "/dashboard/lokasi", icon: MapPin },
          {
            title: "Anggaran",
            href: "/dashboard/anggaran",
            icon: CircleDollarSign,
          },
          {
            title: "Rekomendasi",
            href: "/dashboard/rekomendasi",
            icon: UtensilsCrossed,
          },
          {
            title: "Meal Planner",
            href: "/dashboard/meal-planner",
            icon: CalendarDays,
          },
          {
            title: "Shopping List",
            href: "/dashboard/shopping-list",
            icon: ShoppingCart,
          },
          {
            title: "Analisis Anggaran",
            href: "/dashboard/analisis-anggaran",
            icon: CircleDollarSign,
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.title}
              href={item.href}
              className="group flex items-center justify-between rounded-2xl border border-line/80 bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-brand/35"
            >
              <span className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-xl bg-brand-soft text-brand">
                  <Icon aria-hidden="true" className="size-4" />
                </span>
                <span className="font-semibold text-ink">
                  {item.title}
                </span>
              </span>
              <ArrowRight
                aria-hidden="true"
                className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-brand"
              />
            </Link>
          );
        })}
      </section>
    </div>
  );
}
