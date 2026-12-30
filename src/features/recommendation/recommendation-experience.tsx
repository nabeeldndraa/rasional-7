"use client";

import { ArrowRight, LoaderCircle, RefreshCcw, Sparkles, Download, Share2, Save, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { FoodSecurityPanel } from "@/components/dashboard/food-security-panel";
import { RecommendationCard } from "@/components/dashboard/recommendation-card";
import { RecommendationSummary } from "@/components/dashboard/recommendation-summary";
import { useHouseholdStorage } from "@/hooks/use-household-storage";
import { useRecommendationHistory } from "@/hooks/use-recommendation-history";
import { saveRecommendationResult } from "@/lib/recommendation-result-storage";
import { generateRecommendation, replaceRecommendationItem } from "@/lib/recommendation-engine";
import { createRecommendationFingerprint, normalizeHouseholdData } from "@/lib/recommendation/normalizer";
import type { RecommendationItem, RecommendationMode, RecommendationResult } from "@/types/recommendation";

const periodLabels = { harian: "Harian", mingguan: "Mingguan", bulanan: "Bulanan" } as const;
const categoryLabels = {
  "makanan-pokok": "Makanan pokok",
  "protein-hewani": "Protein hewani",
  "protein-nabati": "Protein nabati",
  "sayur-buah": "Sayur dan buah",
  "bahan-tambahan": "Bahan tambahan",
} as const;
const categoryStyle: Record<string, [string, string]> = {
  "makanan-pokok": ["🍚", "#1F7A4D"],
  "protein-hewani": ["🍗", "#E3A72F"],
  "protein-nabati": ["🫘", "#2A9D8F"],
  "sayur-buah": ["🥦", "#78A96B"],
  "bahan-tambahan": ["🧂", "#D9773F"],
};
const rupiah = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
const card = "rounded-[28px] border border-[#DCE4D6] bg-white p-5 shadow-[0_14px_35px_-28px_rgba(20,51,38,.55)] sm:p-7";
const primary = "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#143326] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#24543B] disabled:opacity-60";
const choice = (on: boolean) => `rounded-3xl border-2 p-4 text-left transition hover:-translate-y-0.5 ${on ? "border-[#1F5138] bg-[#E3EEDE] shadow-md" : "border-[#DCE4D6] bg-white"}`;

function Mascot() {
  return (
    <svg viewBox="0 0 120 120" className="h-32 w-32 shrink-0 sm:h-40 sm:w-40" aria-hidden="true">
      <path d="M22 62C20 38 38 34 44 38C48 22 74 22 78 38C90 32 102 44 98 62Z" fill="#fff" />
      <path d="M62 27C62 12 74 7 86 10C84 23 75 29 62 27Z" fill="#A9C99A" />
      <path d="M14 60H106C104 90 86 110 60 110C34 110 16 90 14 60Z" fill="#E3A72F" />
      <path d="M18 70H102" stroke="#F5EFE6" strokeWidth="5" />
      <circle cx="46" cy="84" r="4" fill="#143326" />
      <circle cx="74" cy="84" r="4" fill="#143326" />
      <path d="M50 94Q60 103 70 94" stroke="#143326" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function Step({ number, title, text }: { number: number; title: string; text: string }) {
  return (
    <div className="flex items-center gap-4">
      <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[#E3A72F] text-xl font-extrabold text-[#143326]">{number}</span>
      <div>
        <h2 className="text-xl font-bold text-[#143326]">{title}</h2>
        <p className="text-sm text-[#66776A]">{text}</p>
      </div>
    </div>
  );
}

export function RecommendationExperience() {
  const { data, isReady, error } = useHouseholdStorage();
  const history = useRecommendationHistory();
  const [mode, setMode] = useState<RecommendationMode>("ekonomis");
  const [preferenceOverride, setPreferenceOverride] = useState<string | null>(null);
  const [result, setResult] = useState<RecommendationResult | null>(null);
  const [selectedAlternativeId, setSelectedAlternativeId] = useState("kombinasi-utama");
  const [customRecommendations, setCustomRecommendations] = useState<RecommendationItem[] | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [tab, setTab] = useState("daftar");

  const currentFingerprint = useMemo(
    () => createRecommendationFingerprint(data, preferenceOverride ?? undefined, mode, JSON.stringify(history.history.entries.slice(-12))),
    [data, preferenceOverride, mode, history.history.entries],
  );
  const isStale = result !== null && result.inputFingerprint !== currentFingerprint;
  const normalized = normalizeHouseholdData(data);

  function persist(next: RecommendationResult, alternativeId: string, custom: RecommendationItem[] | null): boolean {
    if (next.status !== "success") return false;
    try {
      saveRecommendationResult({ result: next, selectedAlternativeId: alternativeId, customRecommendations: custom, preferenceOverride, savedAt: new Date().toISOString() });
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
      const next = generateRecommendation(data, { preferenceOverride: preferenceOverride ?? undefined, mode, history: history.history });
      let nextResult = next;
      setSelectedAlternativeId("kombinasi-utama");
      setCustomRecommendations(null);
      setActionMessage(null);
      if (next.status === "success") {
        const recorded = history.record(next.recommendations.map((item) => item.item.id));
        nextResult = {
          ...next,
          inputFingerprint: createRecommendationFingerprint(data, preferenceOverride ?? undefined, mode, JSON.stringify(recorded.entries.slice(-12))),
        };
        persist(nextResult, "kombinasi-utama", null);
      }
      setResult(nextResult);
      setIsGenerating(false);
    }, 240);
  }

  if (!isReady) {
    return <div className="grid min-h-[60vh] place-items-center text-sm text-muted-foreground">Memuat data rumah tangga...</div>;
  }

  const incomplete = normalized.missingFields.length > 0;
  const activeAlternative = result?.alternatives.find((item) => item.id === selectedAlternativeId) ?? null;
  const picks = customRecommendations ?? activeAlternative?.recommendations ?? result?.recommendations ?? [];
  const total = picks.reduce((sum, item) => sum + item.estimatedCost, 0);
  const remaining = normalized.input ? normalized.input.dailyBudget - total : 0;
  const fit = normalized.input && normalized.input.dailyBudget > 0 ? Math.min(100, (total / normalized.input.dailyBudget) * 100) : 0;
  const swaps = picks.flatMap((pick) => pick.replacementAlternatives.map((item) => ({ ...item, sourceItemId: pick.item.id, sourceItemName: pick.item.name })));
  const security = activeAlternative?.foodSecurity ?? result?.foodSecurity;
  const showResult = result && !isStale && result.status === "success";

  function handleReplace(itemId: string, replacementItemId: string) {
    if (!result || !normalized.input) return;
    const replaced = replaceRecommendationItem(picks, itemId, replacementItemId, result.rankedItems, normalized.input.householdSize, normalized.input.dailyBudget);
    if (replaced) {
      setCustomRecommendations(replaced);
      persist(result, selectedAlternativeId, replaced);
    }
  }

  function handleSave() {
    if (!result || result.status !== "success") return;
    const saved = persist(result, selectedAlternativeId, customRecommendations);
    setActionMessage(saved ? "Rekomendasi berhasil disimpan di browser." : null);
  }

  function handleDownload() {
    if (!result || result.status !== "success") return;
    const rows = [
      ["Nama Pangan", "Kategori", "Jumlah", "Satuan", "Estimasi Biaya"],
      ...picks.map((entry) => [entry.item.name, categoryLabels[entry.item.budgetCategory], String(entry.quantity), entry.item.unit, String(entry.estimatedCost)]),
    ];
    const csv = "\uFEFF" + rows.map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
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
      ...picks.map((entry) => `${entry.item.name} - ${entry.quantity} ${entry.item.unit} - ${rupiah.format(entry.estimatedCost)}`),
      "",
      `Total estimasi: ${rupiah.format(total)}`,
    ].join("\n");
    try {
      if (navigator.share) {
        await navigator.share({ title: "Rekomendasi Pangan RASIONAL", text: content });
        setActionMessage("Menu berhasil dibagikan.");
      } else {
        await navigator.clipboard.writeText(content);
        setActionMessage("Ringkasan rekomendasi berhasil disalin.");
      }
    } catch {
      setActionMessage("Pembagian rekomendasi dibatalkan atau gagal.");
    }
  }

  const guide = incomplete
    ? "Lengkapi dulu data rumah tanggamu, ya."
    : isStale
      ? "Ada yang berubah. Tekan Hitung ulang supaya hasilnya sesuai."
      : showResult
        ? "Rekomendasimu sudah siap! Lihat daftarnya di langkah 3."
        : "Pilih mode, lalu tekan Hasilkan rekomendasi.";

  return (
    <div className="mx-auto w-full max-w-[1100px] space-y-7">
      <section className="flex flex-col items-center gap-5 rounded-[32px] border-b-8 border-[#E3A72F] bg-[#143326] bg-[radial-gradient(rgba(245,239,230,.13)_1.5px,transparent_1.5px)] bg-[length:22px_22px] p-7 text-white sm:flex-row sm:justify-between sm:p-10">
        <div>
          <h1 className="text-3xl font-extrabold sm:text-4xl">Rekomendasi pangan adaptif</h1>
          <p className="mt-3 max-w-xl text-sm leading-7 text-[#DCE9D8]">Dihitung dari profil, lokasi, anggaran, preferensi, dan data pangan simulasi dengan penilaian berbasis aturan.</p>
          <p role="status" className="mt-4 inline-block rounded-2xl bg-[#F5EFE6] px-5 py-3 text-sm font-bold text-[#143326]">💬 {guide}</p>
        </div>
        <Mascot />
      </section>

      {error ? <div role="alert" className="rounded-2xl bg-destructive/10 p-4 text-sm text-destructive">{error}</div> : null}

      <section className={card}>
        <Step number={1} title="Cek data rumah tangga" text="Data ini dipakai untuk menghitung." />
        {incomplete ? (
          <div className="mt-5 rounded-3xl bg-[#F6E3B4] p-5 text-[#143326]">
            <p className="text-sm">Belum lengkap: <b>{normalized.missingFields.join(", ")}</b></p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href="/dashboard/profil-rumah-tangga" className={primary}>Lengkapi profil<ArrowRight className="size-4" /></Link>
              <Link href="/dashboard/anggaran" className={primary}>Atur anggaran<ArrowRight className="size-4" /></Link>
            </div>
          </div>
        ) : normalized.input ? (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["👨‍👩‍👧", "Anggota", `${normalized.input.householdSize} orang`],
              ["📍", "Lokasi", normalized.input.locationLabel],
              ["💰", "Anggaran", rupiah.format(normalized.input.originalBudget)],
              ["🗓️", "Periode", periodLabels[normalized.input.period]],
            ].map(([icon, label, value]) => (
              <div key={label} className="rounded-3xl bg-[#F3F7EF] p-4">
                <span aria-hidden="true" className="text-3xl">{icon}</span>
                <p className="mt-2 text-xs text-[#66776A]">{label}</p>
                <p className="font-bold text-[#143326]">{value}</p>
              </div>
            ))}
          </div>
        ) : null}
      </section>

      {!incomplete ? (
        <section className={card}>
          <Step number={2} title="Atur seleramu" text="Perubahan di sini tidak mengganti profil tersimpan." />
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {([
              ["ekonomis", "🐖", "Mode Ekonomis", "Mengutamakan harga terjangkau dan hemat anggaran."],
              ["variatif", "🌈", "Mode Variatif", "Mengutamakan variasi dan mengurangi pengulangan."],
            ] as const).map(([value, icon, title, text]) => (
              <button key={value} type="button" aria-pressed={mode === value} className={choice(mode === value)} onClick={() => { setMode(value); setCustomRecommendations(null); }}>
                <span aria-hidden="true" className="text-4xl">{icon}</span>
                <span className="mt-2 block font-bold text-[#143326]">{title} {mode === value ? "✓" : ""}</span>
                <span className="mt-1 block text-xs leading-5 text-[#66776A]">{text}</span>
              </button>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap justify-between gap-2 text-sm font-bold text-[#1F5138]">
            <label htmlFor="preferensi">Preferensi pangan</label>
            <button type="button" className="underline" onClick={() => setPreferenceOverride(null)}>Gunakan preferensi tersimpan</button>
          </div>
          <textarea id="preferensi" rows={3} value={preferenceOverride ?? data.profile?.preferences ?? ""} onChange={(event) => setPreferenceOverride(event.target.value)} className="mt-2 w-full resize-none rounded-2xl border-2 border-[#CFDCC8] p-4 text-sm outline-none focus:border-[#1F5138]" />
          {history.history.entries.length > 0 ? <p className="mt-2 text-xs text-[#66776A]">Riwayat {history.history.entries.length} rekomendasi digunakan untuk mengurangi pengulangan pada mode variatif.</p> : null}
          <button type="button" onClick={handleGenerate} disabled={isGenerating} className={`${primary} mt-4 w-full`}>
            {isGenerating ? <><LoaderCircle className="size-4 animate-spin" />Menghitung...</> : result ? <><RefreshCcw className="size-4" />Hitung ulang</> : <><Sparkles className="size-4" />Hasilkan rekomendasi</>}
          </button>
        </section>
      ) : null}

      {showResult ? (
        <>
          <section className={card}>
            <Step number={3} title="Lihat hasilnya" text="Pilih kombinasi, lalu jelajahi tab di bawah." />
            {result.alternatives.length > 1 ? (
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {result.alternatives.map((item) => (
                  <button key={item.id} type="button" aria-pressed={selectedAlternativeId === item.id} className={choice(selectedAlternativeId === item.id)} onClick={() => { setSelectedAlternativeId(item.id); setCustomRecommendations(null); persist(result, item.id, null); }}>
                    <span className="block text-sm font-bold text-[#143326]">{item.label}</span>
                    <span className="mt-2 block text-lg font-extrabold text-[#1F5138]">{rupiah.format(item.totalEstimatedCost)}</span>
                    <span className="text-xs text-[#66776A]">Skor variasi {item.diversityScore.toFixed(0)}</span>
                  </button>
                ))}
              </div>
            ) : null}
          </section>

          <RecommendationSummary result={{ ...result, recommendations: picks, totalEstimatedCost: total, remainingBudget: remaining, budgetFitPercentage: fit }} />

          <div className="grid grid-cols-3 gap-2 rounded-3xl bg-[#E3EEDE] p-2">
            {[["daftar", "🧺 Daftar pangan"], ["analisis", "📊 Analisis"], ["ganti", "🔁 Pengganti"]].map(([id, label]) => (
              <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)} className={`rounded-2xl px-2 py-3 text-sm font-bold ${tab === id ? "bg-[#143326] text-white shadow" : "text-[#143326] hover:bg-white"}`}>{label}</button>
            ))}
          </div>

          {tab === "daftar" ? (
            <section>
              <p className="mb-4 text-sm text-[#66776A]">Urutan dan skor berasal dari penilaian berbasis aturan. Kombinasi belum merupakan menu gizi lengkap.</p>
              <div className="grid gap-5 lg:grid-cols-2">
                {picks.map((pick) => <RecommendationCard key={pick.item.id} recommendation={pick} onReplace={handleReplace} />)}
              </div>
            </section>
          ) : tab === "analisis" ? (
            <section className="grid gap-5 lg:grid-cols-2">
              {security ? <FoodSecurityPanel indicators={security} /> : null}
              <article className={card}>
                <h3 className="text-lg font-bold text-[#143326]">Kontribusi anggaran</h3>
                {Object.entries(categoryLabels).map(([id, label]) => {
                  const cost = picks.filter((pick) => pick.item.budgetCategory === id).reduce((sum, pick) => sum + pick.estimatedCost, 0);
                  const percent = total > 0 ? (cost / total) * 100 : 0;
                  return (
                    <div key={id} className="mt-4">
                      <div className="mb-2 flex justify-between gap-2 text-sm text-[#143326]">
                        <b>{categoryStyle[id][0]} {label}</b>
                        <span>{rupiah.format(cost)} ({percent.toFixed(0)}%)</span>
                      </div>
                      <div className="h-3 overflow-hidden rounded-full bg-[#E8EDE3]">
                        <div className="h-full rounded-full" style={{ width: `${percent}%`, background: categoryStyle[id][1] }} />
                      </div>
                    </div>
                  );
                })}
              </article>
            </section>
          ) : (
            <section className={card}>
              <p className="text-sm text-[#66776A]">Selisih harga dihitung dari data simulasi, bukan prediksi harga pasar.</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {swaps.map((item) => (
                  <article key={`${item.sourceItemId}-${item.itemId}`} className="rounded-3xl bg-[#F7F4EC] p-4 text-[#143326]">
                    <p className="text-xs">Pengganti {item.sourceItemName}</p>
                    <h3 className="mt-1 font-bold">{item.name}</h3>
                    <p className="mt-1 text-xs leading-5 text-[#66776A]">{item.reason}</p>
                    <p className="mt-2 text-xs font-bold">Selisih harga satuan: {item.priceDifference === 0 ? "Rp0" : `${item.priceDifference > 0 ? "+" : "−"}${rupiah.format(Math.abs(item.priceDifference))}`}</p>
                    <button type="button" onClick={() => handleReplace(item.sourceItemId, item.itemId)} className="mt-3 rounded-xl bg-[#143326] px-4 py-2 text-xs font-bold text-white">Gunakan pengganti</button>
                  </article>
                ))}
              </div>
              {swaps.length === 0 ? <p className="text-sm">Belum tersedia alternatif pengganti untuk kombinasi ini.</p> : null}
            </section>
          )}

          <section className="rounded-[28px] bg-[#143326] p-6 text-white">
            <h2 className="text-xl font-bold">Sudah cocok? Simpan menumu</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {[
                { label: "Simpan", icon: Save, run: handleSave },
                { label: "Unduh menu", icon: Download, run: handleDownload },
                { label: "Bagikan", icon: Share2, run: handleShare },
              ].map(({ label, icon: Icon, run }) => (
                <button key={label} type="button" onClick={run} className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#F5EFE6] text-sm font-bold text-[#143326] hover:bg-[#E3A72F]"><Icon className="size-4" />{label}</button>
              ))}
            </div>
            {actionMessage ? <p role="status" className="mt-3 flex items-center gap-2 text-sm"><CheckCircle2 className="size-4" />{actionMessage}</p> : null}
            {saveError ? <p role="alert" className="mt-3 text-sm text-[#FFC9BD]">{saveError}</p> : null}
          </section>

          <p className="rounded-3xl bg-[#F6E3B4] p-5 text-sm leading-6 text-[#143326]">
            ⚠️ Harga dan nilai gizi merupakan data simulasi lokal dan perlu diverifikasi sebelum dipakai untuk keputusan nyata. Sumber dan status data ditampilkan pada setiap rekomendasi.
            {result.filteredOutCount > 0 ? <b className="block">{result.filteredOutCount} pangan disaring berdasarkan pantangan, alergi, atau keterbatasan data.</b> : null}
          </p>
        </>
      ) : result && !isStale ? (
        <section className="rounded-[28px] bg-[#F6E3B4] p-6 text-[#143326]">
          <h2 className="text-xl font-bold">Rekomendasi belum dapat dibuat</h2>
          <p className="mt-2 text-sm">{result.message}</p>
          <ul className="mt-3 list-disc pl-5 text-sm">
            {result.filteredOutReasons.slice(0, 4).map((reason) => <li key={reason}>{reason}</li>)}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
