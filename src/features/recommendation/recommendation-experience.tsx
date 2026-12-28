"use client";

import {
  ArrowLeft,
  ArrowRight,
  CircleDollarSign,
  LoaderCircle,
  MapPin,
  RefreshCcw,
  Sparkles,
  UsersRound,
  Download,
  Share2,
  Save,
  CheckCircle2,
  ArrowRightLeft,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { FoodSecurityPanel } from "@/components/dashboard/food-security-panel";
import { RecommendationCard } from "@/components/dashboard/recommendation-card";
import { RecommendationSummary } from "@/components/dashboard/recommendation-summary";
import { useHouseholdStorage } from "@/hooks/use-household-storage";
import { useRecommendationHistory } from "@/hooks/use-recommendation-history";
import { saveRecommendationResult } from "@/lib/recommendation-result-storage";
import {
  generateRecommendation,
  replaceRecommendationItem,
} from "@/lib/recommendation-engine";
import {
  createRecommendationFingerprint,
  normalizeHouseholdData,
} from "@/lib/recommendation/normalizer";
import type {
  RecommendationItem,
  RecommendationMode,
  RecommendationResult,
} from "@/types/recommendation";

const periodLabels = {
  harian: "Harian",
  mingguan: "Mingguan",
  bulanan: "Bulanan",
} as const;

const categoryLabels = {
  "makanan-pokok": "Makanan pokok",
  "protein-hewani": "Protein hewani",
  "protein-nabati": "Protein nabati",
  "sayur-buah": "Sayur dan buah",
  "bahan-tambahan": "Bahan tambahan",
} as const;

const currencyFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export function RecommendationExperience() {
  const { data, isReady, error } = useHouseholdStorage();
  const history = useRecommendationHistory();
  const [mode, setMode] =
    useState<RecommendationMode>("ekonomis");
  const [preferenceOverride, setPreferenceOverride] = useState<
    string | null
  >(null);
  const [result, setResult] = useState<RecommendationResult | null>(null);
  const [selectedAlternativeId, setSelectedAlternativeId] =
    useState("kombinasi-utama");
  const [customRecommendations, setCustomRecommendations] =
    useState<RecommendationItem[] | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const currentFingerprint = useMemo(
    () =>
      createRecommendationFingerprint(
        data,
        preferenceOverride ?? undefined,
        mode,
        JSON.stringify(history.history.entries.slice(-12)),
      ),
    [data, preferenceOverride, mode, history.history.entries],
  );
  const isStale =
    result !== null &&
    result.inputFingerprint !== currentFingerprint;
  const normalized = normalizeHouseholdData(data);

  const [saveError, setSaveError] = useState<string | null>(null);

  const [actionMessage, setActionMessage] = useState<string | null>(null);

  function persistRecommendation(
    nextResult: RecommendationResult,
    nextAlternativeId: string,
    nextCustomRecommendations: RecommendationItem[] | null,
  ): boolean {
    if (nextResult.status !== "success") return false;

    try {
      saveRecommendationResult({
        result: nextResult,
        selectedAlternativeId: nextAlternativeId,
        customRecommendations: nextCustomRecommendations,
        preferenceOverride,
        savedAt: new Date().toISOString(),
      });

      setSaveError(null);
      return true;
    } catch {
      setSaveError("Hasil rekomendasi gagal disimpan. Periksa penyimpanan browser.");
      return false;
    }
  }

  function handleGenerate() {
    setIsGenerating(true);
    window.setTimeout(() => {
      const next = generateRecommendation(data, {
        preferenceOverride: preferenceOverride ?? undefined,
        mode,
        history: history.history,
      });

      let nextResult = next;

      setSelectedAlternativeId("kombinasi-utama");
      setCustomRecommendations(null);

      if (next.status === "success") {
        const recorded = history.record(
          next.recommendations.map((item) => item.item.id),
        );

        nextResult = {
          ...next,
          inputFingerprint: createRecommendationFingerprint(
            data,
            preferenceOverride ?? undefined,
            mode,
            JSON.stringify(recorded.entries.slice(-12)),
          ),
        };

        persistRecommendation(nextResult, "kombinasi-utama", null);
      }

      setResult(nextResult);
      setIsGenerating(false);
    }, 240);
  }

  function handleSave() {
    if (!result || result.status !== "success") return;

    const saved = persistRecommendation(
      result,
      selectedAlternativeId,
      customRecommendations,
    );

    setActionMessage(
      saved ? "Rekomendasi berhasil disimpan di browser." : null,
    );
  }

  function handleDownload() {
    if (!result || result.status !== "success") return;

    const rows = [
      ["Nama Pangan", "Kategori", "Jumlah", "Satuan", "Estimasi Biaya"],
      ...displayRecommendations.map((entry) => [
        entry.item.name,
        categoryLabels[entry.item.budgetCategory],
        String(entry.quantity),
        entry.item.unit,
        String(entry.estimatedCost),
      ]),
    ];

    const csv = "\uFEFF" + rows
      .map((row) =>
        row
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(","),
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "menu-rekomendasi-rasional.csv";
    link.click();

    URL.revokeObjectURL(url);
    setActionMessage("Menu rekomendasi berhasil diunduh.");
  }

  async function handleShare() {
    if (!result || result.status !== "success") return;

    const content = [
      "Rekomendasi Pangan RASIONAL 7.0",
      "",
      ...displayRecommendations.map(
        (entry) =>
          `${entry.item.name} - ${entry.quantity} ${entry.item.unit} - ${currencyFormatter.format(entry.estimatedCost)}`,
      ),
      "",
      `Total estimasi: ${currencyFormatter.format(displayTotal)}`,
    ].join("\n");

    try {
      if (navigator.share) {
        await navigator.share({
          title: "Rekomendasi Pangan RASIONAL",
          text: content,
        });
        setActionMessage("Menu berhasil dibagikan.");
      } else {
        await navigator.clipboard.writeText(content);
        setActionMessage("Ringkasan rekomendasi berhasil disalin.");
      }
    } catch {
      setActionMessage("Pembagian rekomendasi dibatalkan atau gagal.");
    }
  }

  if (!isReady) {
    return (
      <div className="grid min-h-[60vh] place-items-center text-sm text-muted-foreground">
        Memuat data rumah tangga...
      </div>
    );
  }

  const hasIncompleteData =
    normalized.missingFields.length > 0;
  const activeAlternative =
    result?.alternatives.find(
      (alternative) =>
        alternative.id === selectedAlternativeId,
    ) ?? null;
  const displayRecommendations =
    customRecommendations ??
    activeAlternative?.recommendations ??
    result?.recommendations ??
    [];
  const displayTotal = displayRecommendations.reduce(
    (sum, item) => sum + item.estimatedCost,
    0,
  );
  const displayRemaining = normalized.input
    ? normalized.input.dailyBudget - displayTotal
    : 0;
  const displayFit =
    normalized.input && normalized.input.dailyBudget > 0
      ? Math.min(
        100,
        (displayTotal / normalized.input.dailyBudget) * 100,
      )
      : 0;

  const priceAlternatives = displayRecommendations.flatMap(
    (recommendation) =>
      recommendation.replacementAlternatives.map((alternative) => ({
        ...alternative,
        sourceItemId: recommendation.item.id,
        sourceItemName: recommendation.item.name,
      })),
  );

  function handleReplace(
    itemId: string,
    replacementItemId: string,
  ) {
    if (!result || !normalized.input) return;

    const replaced = replaceRecommendationItem(
      displayRecommendations,
      itemId,
      replacementItemId,
      result.rankedItems,
      normalized.input.householdSize,
      normalized.input.dailyBudget,
    );

    if (replaced) {
      setCustomRecommendations(replaced);

      persistRecommendation(
        result,
        selectedAlternativeId,
        replaced,
      );
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1100px]">
      <section className="relative overflow-hidden rounded-[2rem] bg-ink px-6 py-8 text-brand-foreground sm:px-8 sm:py-10">
        <div className="absolute -right-16 -top-20 size-64 rounded-full border-[38px] border-signal/20" />
        <div className="relative max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-signal">
            Mesin rekomendasi prototype
          </p>
          <h1 className="mt-4 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            Rekomendasi Pangan Adaptif
          </h1>
          <p className="mt-4 max-w-2xl leading-7 text-brand-foreground/70">
            Hasil dihitung dari profil, lokasi, anggaran, preferensi, dan
            dataset pangan simulasi menggunakan rule-based scoring yang dapat
            dijelaskan.
          </p>
        </div>
      </section>

      {error ? (
        <div
          role="alert"
          className="mt-5 rounded-2xl border border-destructive/25 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {error}
        </div>
      ) : null}

      {hasIncompleteData ? (
        <section className="mt-5 rounded-3xl border border-signal/35 bg-signal-soft p-5 sm:p-6">
          <h2 className="text-xl font-semibold text-ink">
            Data rumah tangga belum lengkap
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Lengkapi bagian berikut sebelum menghasilkan rekomendasi:
          </p>
          <p className="mt-2 text-sm font-medium text-ink">
            {normalized.missingFields.join(", ")}.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/dashboard/profil-rumah-tangga"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-brand-foreground"
            >
              Lengkapi profil
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link
              href="/dashboard/anggaran"
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-card px-4 text-sm font-semibold text-ink"
            >
              Atur anggaran
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </section>
      ) : (
        <>
          {normalized.input ? (
            <section className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {[
                {
                  label: "Anggota rumah tangga",
                  value: `${normalized.input.householdSize} orang`,
                  icon: UsersRound,
                },
                {
                  label: "Lokasi",
                  value: normalized.input.locationLabel,
                  icon: MapPin,
                },
                {
                  label: "Anggaran",
                  value: currencyFormatter.format(
                    normalized.input.originalBudget,
                  ),
                  icon: CircleDollarSign,
                },
                {
                  label: "Periode",
                  value: periodLabels[normalized.input.period],
                  icon: Sparkles,
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <article
                    key={item.label}
                    className="rounded-2xl border border-line/80 bg-card p-4"
                  >
                    <div className="flex items-center gap-3">
                      <span className="grid size-9 place-items-center rounded-xl bg-brand-soft text-brand">
                        <Icon aria-hidden="true" className="size-4" />
                      </span>
                      <div>
                        <p className="text-xs text-muted-foreground">
                          {item.label}
                        </p>
                        <p className="mt-1 text-sm font-semibold text-ink">
                          {item.value}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>
          ) : null}

          <section className="mt-5 rounded-3xl border border-line/80 bg-card p-5 sm:p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-xl">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
                  Parameter preferensi
                </p>
                <h2 className="mt-2 text-xl font-semibold text-ink">
                  Sesuaikan preferensi sementara
                </h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Perubahan ini digunakan pada perhitungan berikutnya dan tidak
                  mengganti data profil yang tersimpan.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreferenceOverride(null)}
                className="text-sm font-semibold text-brand hover:text-brand/80"
              >
                Gunakan preferensi tersimpan
              </button>
            </div>
            <textarea
              rows={3}
              value={
                preferenceOverride ??
                data.profile?.preferences ??
                ""
              }
              onChange={(event) =>
                setPreferenceOverride(event.target.value)
              }
              className="mt-5 w-full resize-none rounded-2xl border border-line bg-background px-4 py-3 text-sm text-ink outline-none focus:border-brand focus:ring-3 focus:ring-brand/15"
              aria-label="Preferensi pangan untuk rekomendasi"
            />
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {([
                {
                  value: "ekonomis",
                  title: "Mode Ekonomis",
                  description:
                    "Memprioritaskan keterjangkauan dan efisiensi anggaran.",
                },
                {
                  value: "variatif",
                  title: "Mode Variatif",
                  description:
                    "Memprioritaskan variasi dan mengurangi pengulangan riwayat.",
                },
              ] as const).map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    setMode(option.value);
                    setCustomRecommendations(null);
                  }}
                  className={`rounded-2xl border p-4 text-left transition-all ${mode === option.value
                    ? "border-brand bg-brand-soft"
                    : "border-line/80 bg-background hover:border-brand/35"
                    }`}
                >
                  <span className="block text-sm font-semibold text-ink">
                    {option.title}
                  </span>
                  <span className="mt-2 block text-xs leading-5 text-muted-foreground">
                    {option.description}
                  </span>
                </button>
              ))}
            </div>
            {history.history.entries.length > 0 ? (
              <p className="mt-4 text-xs text-muted-foreground">
                Riwayat {history.history.entries.length} rekomendasi
                digunakan untuk mengurangi pengulangan pada mode variatif.
              </p>
            ) : null}
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleGenerate}
                disabled={isGenerating}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand px-6 text-sm font-semibold text-brand-foreground transition-all hover:-translate-y-0.5 hover:bg-brand/90 disabled:pointer-events-none disabled:opacity-60"
              >
                {isGenerating ? (
                  <>
                    <LoaderCircle
                      aria-hidden="true"
                      className="size-4 animate-spin"
                    />
                    Menghitung...
                  </>
                ) : result ? (
                  <>
                    <RefreshCcw aria-hidden="true" className="size-4" />
                    Hitung ulang
                  </>
                ) : (
                  <>
                    <Sparkles aria-hidden="true" className="size-4" />
                    Hasilkan rekomendasi
                  </>
                )}
              </button>
              <Link
                href="/dashboard/profil-rumah-tangga"
                className="inline-flex h-12 items-center gap-2 rounded-xl border border-line bg-card px-5 text-sm font-semibold text-ink"
              >
                <ArrowLeft aria-hidden="true" className="size-4" />
                Kembali ke profil
              </Link>
              <Link
                href="/dashboard/anggaran"
                className="inline-flex h-12 items-center gap-2 rounded-xl border border-line bg-card px-5 text-sm font-semibold text-ink"
              >
                Kembali ke anggaran
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </section>
        </>
      )}

      {isStale ? (
        <div
          role="status"
          className="mt-5 rounded-2xl border border-signal/35 bg-signal-soft px-4 py-3 text-sm text-ink"
        >
          Data atau preferensi berubah. Hasil sebelumnya belum lagi sesuai,
          silakan hitung ulang.
        </div>
      ) : null}

      {result && !isStale && result.status === "success" ? (
        <div className="mt-8 space-y-8">
          {result.alternatives.length > 1 ? (
            <section className="rounded-3xl border border-line/80 bg-card p-5 sm:p-6">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
                Pilihan kombinasi
              </p>
              <h2 className="mt-2 text-xl font-semibold text-ink">
                Alternatif rekomendasi
              </h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {result.alternatives.map((alternative) => (
                  <button
                    key={alternative.id}
                    type="button"
                    onClick={() => {
                      setSelectedAlternativeId(alternative.id);
                      setCustomRecommendations(null);

                      persistRecommendation(
                        result,
                        alternative.id,
                        null,
                      );
                    }}
                    className={`rounded-2xl border p-4 text-left transition-all ${selectedAlternativeId === alternative.id
                      ? "border-brand bg-brand-soft"
                      : "border-line/80 bg-background hover:border-brand/35"
                      }`}
                  >
                    <span className="block text-sm font-semibold text-ink">
                      {alternative.label}
                    </span>
                    <span className="mt-2 block text-xs text-muted-foreground">
                      {currencyFormatter.format(
                        alternative.totalEstimatedCost,
                      )}{" "}
                      · variasi {alternative.diversityScore.toFixed(0)}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          ) : null}

          <RecommendationSummary
            result={{
              ...result,
              recommendations: displayRecommendations,
              totalEstimatedCost: displayTotal,
              remainingBudget: displayRemaining,
              budgetFitPercentage: displayFit,
            }}
          />

          <section>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
                Daftar rekomendasi
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-ink">
                Kombinasi pangan yang disarankan
              </h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                Urutan dan skor berasal dari rule-based scoring. Kombinasi
                belum merupakan menu gizi lengkap.
              </p>
            </div>
            <div className="mt-5 grid gap-5 lg:grid-cols-2">
              {displayRecommendations.map((recommendation) => (
                <RecommendationCard
                  key={recommendation.item.id}
                  recommendation={recommendation}
                  onReplace={handleReplace}
                />
              ))}
            </div>
          </section>

          <section className="grid gap-5 lg:grid-cols-[1fr_1fr]">
            {activeAlternative?.foodSecurity ??
              result.foodSecurity ? (
              <FoodSecurityPanel
                indicators={
                  activeAlternative?.foodSecurity ??
                  result.foodSecurity!
                }
              />
            ) : null}
            <article className="rounded-3xl border border-line/80 bg-card p-5 sm:p-6">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
                Analisis komposisi
              </p>
              <h2 className="mt-2 text-xl font-semibold text-ink">
                Kontribusi anggaran
              </h2>
              <div className="mt-6 space-y-4">
                {Object.entries(categoryLabels).map(([category, label]) => {
                  const selected = displayRecommendations.filter(
                    (entry) =>
                      entry.item.budgetCategory === category,
                  );
                  const cost = selected.reduce(
                    (sum, entry) => sum + entry.estimatedCost,
                    0,
                  );
                  const percentage =
                    displayTotal > 0
                      ? (cost / displayTotal) * 100
                      : 0;
                  return (
                    <div key={category}>
                      <div className="mb-2 flex items-center justify-between text-sm">
                        <span className="font-medium text-ink">{label}</span>
                        <span className="text-muted-foreground">
                          {currencyFormatter.format(cost)} ·{" "}
                          {percentage.toFixed(0)}%
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-sand">
                        <div
                          className="h-full rounded-full bg-signal"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </article>
          </section>

          <section className="rounded-3xl border border-line/80 bg-card p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
                <ArrowRightLeft className="size-5" />
              </span>

              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
                  Alternatif pangan
                </p>
                <h2 className="mt-2 text-xl font-semibold text-ink">
                  Alternatif Pengganti Pangan
                </h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Pilih bahan pengganti dari alternatif yang tersedia. Selisih harga
                  dihitung dari data simulasi, bukan prediksi kenaikan harga pasar.
                </p>
              </div>
            </div>

            {priceAlternatives.length > 0 ? (
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {priceAlternatives.map((alternative) => (
                  <article
                    key={`${alternative.sourceItemId}-${alternative.itemId}`}
                    className="rounded-2xl border border-line/80 bg-background p-4"
                  >
                    <p className="text-xs text-muted-foreground">
                      Pengganti {alternative.sourceItemName}
                    </p>

                    <h3 className="mt-2 font-semibold text-ink">
                      {alternative.name}
                    </h3>

                    <p className="mt-2 text-xs leading-5 text-muted-foreground">
                      {alternative.reason}
                    </p>

                    <div className="mt-4 flex items-center justify-between gap-3">
                      <span className="text-xs font-semibold text-brand">
                        {alternative.priceDifference === 0
                          ? "Selisih harga satuan: Rp0"
                          : `Selisih harga satuan: ${alternative.priceDifference > 0 ? "+" : "−"}${currencyFormatter.format(Math.abs(alternative.priceDifference))}`}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          handleReplace(
                            alternative.sourceItemId,
                            alternative.itemId,
                          )
                        }
                        className="rounded-lg bg-brand px-3 py-2 text-xs font-semibold text-brand-foreground hover:bg-brand/90"
                      >
                        Gunakan pengganti
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="mt-5 rounded-xl bg-background p-4 text-sm text-muted-foreground">
                Belum tersedia alternatif pengganti untuk kombinasi ini.
              </p>
            )}
          </section>

          <section className="rounded-3xl border border-line/80 bg-card p-5 sm:p-6">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
              Langkah berikutnya
            </p>

            <h2 className="mt-2 text-xl font-semibold text-ink">
              Aksi Selanjutnya
            </h2>

            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Simpan hasil rekomendasi atau gunakan sebagai acuan perencanaan
              kebutuhan pangan rumah tangga.
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <button
                type="button"
                onClick={handleSave}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-brand-foreground hover:bg-brand/90"
              >
                <Save className="size-4" />
                Simpan
              </button>

              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-line bg-background px-4 text-sm font-semibold text-ink hover:border-brand/40"
              >
                <Download className="size-4" />
                Unduh Menu
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-line bg-background px-4 text-sm font-semibold text-ink hover:border-brand/40"
              >
                <Share2 className="size-4" />
                Bagikan
              </button>
            </div>

            {actionMessage && (
              <p role="status" className="mt-4 flex items-center gap-2 text-sm text-brand">
                <CheckCircle2 className="size-4 shrink-0" />
                {actionMessage}
              </p>
            )}

            {saveError && (
              <p role="alert" className="mt-3 text-sm text-destructive">
                {saveError}
              </p>
            )}
          </section>

          <section className="rounded-3xl border border-signal/35 bg-signal-soft p-5 sm:p-6">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-ink/65">
              Informasi dataset
            </p>
            <h2 className="mt-2 text-xl font-semibold text-ink">
              Data simulasi untuk demonstrasi
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Harga dan nilai gizi pada dataset merupakan simulasi lokal.
              Nilai perlu diverifikasi sebelum digunakan untuk keputusan nyata.
              Sumber dan status data ditampilkan pada setiap rekomendasi.
            </p>
            {result.filteredOutCount > 0 ? (
              <p className="mt-4 text-sm font-medium text-ink">
                {result.filteredOutCount} pangan disaring berdasarkan pantangan,
                alergi, atau keterbatasan data.
              </p>
            ) : null}
          </section>
        </div>
      ) : result && !isStale ? (
        <section className="mt-8 rounded-3xl border border-signal/35 bg-signal-soft p-6">
          <h2 className="text-xl font-semibold text-ink">
            Rekomendasi belum dapat dibuat
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            {result.message}
          </p>
          {result.filteredOutReasons.length > 0 ? (
            <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              {result.filteredOutReasons.slice(0, 4).map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
