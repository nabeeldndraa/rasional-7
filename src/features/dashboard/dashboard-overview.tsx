"use client";

import { ArrowRight, CalendarDays, CircleDollarSign, ShoppingCart, MapPin, UsersRound, UtensilsCrossed } from "lucide-react";
import Link from "next/link";
import type { DemoUser } from "@/features/auth/types";
import { useRecommendationResult } from "@/hooks/use-recommendation-result";
import { useRecommendationHistory } from "@/hooks/use-recommendation-history";
import { createRecommendationFingerprint } from "@/lib/recommendation/normalizer";
import { locationProvinces } from "@/data/locations";
import { useHouseholdStorage } from "@/hooks/use-household-storage";
import { usePlanningStorage } from "@/hooks/use-planning-storage";
import { getHouseholdCompleteness } from "@/lib/household-storage";
import { calculateBudgetAnalytics } from "@/lib/budget-analytics";

const periodLabels = { harian: "Harian", mingguan: "Mingguan", bulanan: "Bulanan" } as const;
const rupiah = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
const colors: Record<string, string> = {
  "makanan-pokok": "#1F7A4D",
  "protein-hewani": "#E3A72F",
  "protein-nabati": "#2A9D8F",
  sayuran: "#78A96B",
  "sayur-buah": "#78A96B",
  "buah-buahan": "#8E6BBF",
  "bahan-tambahan": "#D9773F",
};
const card = "rounded-[28px] border border-[#DCE4D6] bg-white p-5 shadow-[0_14px_35px_-28px_rgba(20,51,38,.55)] sm:p-6";
const button = "inline-flex items-center justify-center gap-2 rounded-xl bg-[#143326] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#24543B]";

const menu = [
  { title: "Profil", href: "/dashboard/profil-rumah-tangga", icon: UsersRound },
  { title: "Lokasi", href: "/dashboard/lokasi", icon: MapPin },
  { title: "Anggaran", href: "/dashboard/anggaran", icon: CircleDollarSign },
  { title: "Rekomendasi", href: "/dashboard/rekomendasi", icon: UtensilsCrossed },
  { title: "Meal Planner", href: "/dashboard/meal-planner", icon: CalendarDays },
  { title: "Shopping List", href: "/dashboard/shopping-list", icon: ShoppingCart },
  { title: "Analisis Anggaran", href: "/dashboard/analisis-anggaran", icon: CircleDollarSign },
];

function Mascot({ sad = false }: { sad?: boolean }) {
  return (
    <svg viewBox="0 0 120 120" className="h-32 w-32 shrink-0 sm:h-40 sm:w-40" aria-hidden="true">
      <path d="M22 62C20 38 38 34 44 38C48 22 74 22 78 38C90 32 102 44 98 62Z" fill="#fff" />
      <path d="M62 27C62 12 74 7 86 10C84 23 75 29 62 27Z" fill="#A9C99A" />
      <path d="M14 60H106C104 90 86 110 60 110C34 110 16 90 14 60Z" fill="#E3A72F" />
      <path d="M18 70H102" stroke="#F5EFE6" strokeWidth="5" />
      <circle cx="46" cy="84" r="4" fill="#143326" />
      <circle cx="74" cy="84" r="4" fill="#143326" />
      <path d={sad ? "M50 100Q60 91 70 100" : "M50 94Q60 103 70 94"} stroke="#143326" strokeWidth="3" fill="none" strokeLinecap="round" />
      {sad ? <path d="M82 88Q88 97 82 100Q76 97 82 88Z" fill="#8CC7E8" /> : null}
    </svg>
  );
}

function Heading({ title, text }: { title: string; text: string }) {
  return (
    <div>
      <h2 className="flex items-center gap-3 text-xl font-bold text-[#143326]">
        <span className="h-7 w-2 shrink-0 rounded-full bg-[#E3A72F]" />
        {title}
      </h2>
      <p className="mt-1 text-sm text-[#66776A]">{text}</p>
    </div>
  );
}

function Distribution({ items }: { items: { id: string; label: string; cost: number; percentage: number }[] }) {
  return (
    <div className="mt-5 space-y-4">
      <div className="flex h-5 overflow-hidden rounded-full bg-[#E8EDE3]">
        {items.map((item) => (
          <div key={item.id} style={{ width: `${item.percentage}%`, background: colors[item.id] ?? "#1F5138" }} title={`${item.label}: ${rupiah.format(item.cost)}`} />
        ))}
      </div>
      {items.map((item) => (
        <div key={item.id} className="flex items-center justify-between gap-3 rounded-2xl bg-[#F7F4EC] p-3 text-sm">
          <span className="flex items-center gap-2 font-semibold text-[#143326]">
            <span className="size-4 shrink-0 rounded-md" style={{ background: colors[item.id] ?? "#1F5138" }} />
            {item.label}
          </span>
          <span className="text-right">
            <b className="block text-[#143326]">{rupiah.format(item.cost)}</b>
            <span className="text-xs text-[#66776A]">{item.percentage.toFixed(1)}%</span>
          </span>
        </div>
      ))}
    </div>
  );
}

function Empty({ text, href, action }: { text: string; href: string; action: string }) {
  return (
    <div className="mt-5 rounded-3xl border-2 border-dashed border-[#B9CDB2] bg-[#F3F7EF] p-7 text-center">
      <span aria-hidden="true" className="text-5xl">🧺</span>
      <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-[#52685A]">{text}</p>
      <Link href={href} className={`${button} mt-4`}>{action}<ArrowRight aria-hidden="true" className="size-4" /></Link>
    </div>
  );
}

export function DashboardOverview({ user }: { user: DemoUser }) {
  const { data, isReady, error: householdError } = useHouseholdStorage();
  const { data: planningData, isReady: planningReady, error: planningError } = usePlanningStorage();
  const { savedResult, isReady: recommendationReady } = useRecommendationResult();
  const history = useRecommendationHistory();

  if (!isReady || !planningReady || !recommendationReady) {
    return <div className="grid min-h-[60vh] place-items-center text-sm text-muted-foreground">Memuat data dashboard...</div>;
  }

  const completeness = getHouseholdCompleteness(data);
  const province = locationProvinces.find((item) => item.id === data.location?.province);
  const city = province?.cities.find((item) => item.id === data.location?.cityId);
  const analytics = calculateBudgetAnalytics(data.budget, planningData.mealPlan, planningData.shoppingList);
  const saved = savedResult?.result ?? null;
  const fingerprint = savedResult
    ? createRecommendationFingerprint(data, savedResult.preferenceOverride ?? undefined, savedResult.result.mode, JSON.stringify(history.history.entries.slice(-12)))
    : null;
  const isStale = saved !== null && saved.inputFingerprint !== fingerprint;
  const alternative = saved?.alternatives.find((item) => item.id === savedResult?.selectedAlternativeId);
  const picks = savedResult
    ? savedResult.customRecommendations ?? alternative?.recommendations ?? saved?.recommendations ?? []
    : [];
  const total = picks.reduce((sum, item) => sum + item.estimatedCost, 0);
  const remaining = Math.max(0, (saved?.normalizedInput?.dailyBudget ?? 0) - total);

  const basket = [
    ["makanan-pokok", "Makanan pokok"],
    ["protein-hewani", "Protein hewani"],
    ["protein-nabati", "Protein nabati"],
    ["sayur-buah", "Sayur dan buah"],
    ["bahan-tambahan", "Bahan tambahan"],
  ]
    .map(([id, label]) => {
      const cost = picks.filter((item) => item.item.budgetCategory === id).reduce((sum, item) => sum + item.estimatedCost, 0);
      return { id, label, cost, percentage: total > 0 ? (cost / total) * 100 : 0 };
    })
    .filter((item) => item.cost > 0);

  const planner = analytics.categoryBreakdown
    .filter((item) => item.cost > 0)
    .sort((a, b) => b.cost - a.cost)
    .map((item) => ({ id: item.category, label: item.label, cost: item.cost, percentage: item.percentage }));

  const used = Math.min(Math.max(analytics.usedPercentage, 0), 100);
  const complete = completeness.status === "lengkap";
  const message = analytics.overBudget
    ? "Ups, belanja sudah melewati anggaran. Yuk cek lagi daftarnya."
    : complete
      ? "Data rumah tanggamu lengkap. Saatnya merencanakan menu!"
      : "Lengkapi profil, lokasi, dan anggaran supaya ringkasanmu akurat.";

  const info = [
    ["👤", "Kepala rumah tangga", data.profile?.headName ?? "Belum diisi"],
    ["👨‍👩‍👧", "Anggota keluarga", data.profile ? `${data.profile.members.length} orang` : "Belum diisi"],
    ["📍", "Lokasi", city ? `${city.label}, ${province?.label ?? ""}` : "Belum diisi"],
    ["🗓️", "Periode anggaran", data.budget ? periodLabels[data.budget.period] : "Belum diisi"],
    ["✅", "Kelengkapan data", `${completeness.completedSections}/${completeness.totalSections} bagian terisi`],
  ];

  const steps = [
    { label: "Isi profil", done: Boolean(data.profile), href: "/dashboard/profil-rumah-tangga" },
    { label: "Atur lokasi", done: Boolean(data.location), href: "/dashboard/lokasi" },
    { label: "Atur anggaran", done: Boolean(data.budget), href: "/dashboard/anggaran" },
    { label: "Susun menu", done: analytics.plannerCost > 0, href: "/dashboard/meal-planner" },
    { label: "Daftar belanja", done: analytics.shoppingCost > 0, href: "/dashboard/shopping-list" },
    { label: "Rekomendasi", done: saved?.status === "success" && !isStale, href: "/dashboard/rekomendasi" },
  ];
  const doneCount = steps.filter((step) => step.done).length;

  return (
    <div className="mx-auto w-full max-w-[1100px] space-y-7">
      <section className="flex flex-col items-center gap-5 overflow-hidden rounded-[32px] border-b-8 border-[#E3A72F] bg-[#143326] bg-[radial-gradient(rgba(245,239,230,.13)_1.5px,transparent_1.5px)] bg-[length:22px_22px] p-7 text-white sm:flex-row sm:justify-between sm:p-10">
        <div>
          <h1 className="text-3xl font-extrabold sm:text-4xl">Selamat datang, {user.name}.</h1>
          <p className="mt-4 max-w-md rounded-2xl bg-[#F5EFE6] px-5 py-4 text-sm font-medium leading-6 text-[#143326]">{message}</p>
          <Link href={complete ? "/dashboard/meal-planner" : "/dashboard/profil-rumah-tangga"} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#E3A72F] px-6 py-3 text-sm font-bold text-[#143326] hover:bg-[#F0BC52]">
            {complete ? "Buka Meal Planner" : "Lengkapi profil"}<ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
        <Mascot sad={analytics.overBudget} />
      </section>

      {householdError || planningError ? (
        <div role="alert" className="rounded-2xl border border-destructive/25 bg-destructive/10 p-4 text-sm text-destructive">{householdError || planningError}</div>
      ) : null}

      <nav aria-label="Menu fitur" className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {menu.map(({ title, href, icon: Icon }) => (
          <Link key={href} href={href} className="flex flex-col items-center gap-2 rounded-3xl border border-[#DCE4D6] bg-white p-4 text-center text-xs font-bold text-[#143326] transition hover:-translate-y-1 hover:border-[#1F5138] hover:shadow-md">
            <span className="grid size-12 place-items-center rounded-2xl bg-[#1F5138] text-[#F5EFE6]"><Icon aria-hidden="true" className="size-5" /></span>
            {title}
          </Link>
        ))}
      </nav>

      <section className={card}>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <Heading title="Perjalanan perencanaanmu" text="Selesaikan langkah demi langkah." />
          <p className="rounded-full bg-[#F6E3B4] px-4 py-2 text-sm font-bold text-[#143326]">🏆 {doneCount} dari {steps.length} selesai</p>
        </div>
        <div className="mt-4 h-3 overflow-hidden rounded-full bg-[#E3EEDE]">
          <div className="h-full rounded-full bg-gradient-to-r from-[#1F5138] to-[#E3A72F] transition-all" style={{ width: `${(doneCount / steps.length) * 100}%` }} />
        </div>
        <ol className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {steps.map((step, index) => (
            <li key={step.label}>
              <Link href={step.href} className={`flex h-full flex-col items-center gap-2 rounded-2xl border-2 p-3 text-center text-xs font-bold transition hover:-translate-y-1 ${step.done ? "border-[#1F5138] bg-[#E3EEDE] text-[#143326]" : "border-dashed border-[#C9D5C3] text-[#66776A]"}`}>
                <span className={`grid size-10 place-items-center rounded-full text-sm ${step.done ? "bg-[#1F5138] text-white" : "bg-[#F5EFE6]"}`}>{step.done ? "✓" : index + 1}</span>
                {step.label}
                <span className="font-normal">{step.done ? "Selesai" : "Belum"}</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid gap-5 lg:grid-cols-[1.3fr_.7fr]">
        <div className="rounded-[28px] bg-gradient-to-br from-[#1F5138] to-[#2F6B4F] p-6 text-white sm:p-8">
          <p className="text-sm text-[#DCE9D8]">Total anggaran pangan {data.budget ? periodLabels[data.budget.period].toLowerCase() : "(belum diatur)"}</p>
          <p className="mt-2 break-words text-4xl font-extrabold sm:text-5xl">{rupiah.format(analytics.totalBudget)}</p>
          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-[#F5EFE6] p-4 text-[#143326]">
              <p className="text-xs">🛒 Estimasi pengeluaran</p>
              <p className="mt-2 text-xl font-bold">{rupiah.format(analytics.shoppingCost)}</p>
              <p className="mt-1 text-xs text-[#66776A]">{planningData.shoppingList ? "Berdasarkan daftar belanja" : "Belum ada daftar belanja"}</p>
            </div>
            <div className={`rounded-2xl p-4 ${analytics.remainingBudget < 0 ? "bg-[#FBE3DE] text-[#9B2C1F]" : "bg-[#F6E3B4] text-[#143326]"}`}>
              <p className="text-xs">🐖 Sisa anggaran</p>
              <p className="mt-2 text-xl font-bold">{rupiah.format(analytics.remainingBudget)}</p>
              <p className="mt-1 text-xs">{analytics.remainingBudget < 0 ? "Pengeluaran melebihi anggaran" : "Masih tersedia"}</p>
            </div>
          </div>
        </div>
        <div className={`${card} flex flex-col items-center justify-center text-center`}>
          <div role="progressbar" aria-label="Persentase penggunaan anggaran" aria-valuenow={used} aria-valuemin={0} aria-valuemax={100} className="grid size-44 place-items-center rounded-full" style={{ background: `conic-gradient(${analytics.overBudget ? "#C2412D" : "#E3A72F"} ${used}%, #E3EEDE 0)` }}>
            <div className="grid size-32 place-items-center rounded-full bg-white text-3xl font-extrabold text-[#143326]">{analytics.usedPercentage.toFixed(1)}%</div>
          </div>
          <p className="mt-4 text-sm font-bold text-[#143326]">Anggaran terpakai</p>
        </div>
      </section>

      <section className={card}>
        <Heading title="Kondisi rumah tangga" text="Data yang sudah tersimpan." />
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {info.map(([icon, label, value]) => (
            <div key={label} className="rounded-3xl bg-[#F3F7EF] p-4">
              <span aria-hidden="true" className="text-3xl">{icon}</span>
              <p className="mt-3 text-xs text-[#66776A]">{label}</p>
              <p className="mt-1 break-words text-sm font-bold text-[#143326]">{value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid items-start gap-5 lg:grid-cols-2">
        <article className={card}>
          <Heading title="Pengeluaran per kelompok pangan" text="Estimasi biaya dari Meal Planner." />
          {analytics.plannerCost > 0 ? (
            <>
              <Distribution items={planner} />
              <p className="mt-4 flex justify-between border-t pt-4 text-sm font-bold text-[#143326]"><span>Total estimasi</span><span>{rupiah.format(analytics.plannerCost)}</span></p>
            </>
          ) : (
            <Empty text="Tambahkan bahan pangan ke Meal Planner untuk melihat distribusinya." href="/dashboard/meal-planner" action="Buka Meal Planner" />
          )}
        </article>

        <article className={card}>
          <Heading title="Pilihan pangan rumah tangga" text="Hasil rekomendasi terakhir." />
          {isStale ? (
            <Empty text="Data rumah tangga atau preferensi berubah. Hitung ulang rekomendasi." href="/dashboard/rekomendasi" action="Hitung ulang" />
          ) : saved?.status === "success" ? (
            <>
              <div className="mt-5 grid grid-cols-2 gap-3 text-[#143326]">
                <div className="rounded-2xl bg-[#E3EEDE] p-4"><p className="text-xs">Estimasi keranjang</p><p className="mt-1 text-lg font-bold">{rupiah.format(total)}</p></div>
                <div className="rounded-2xl bg-[#F6E3B4] p-4"><p className="text-xs">Sisa anggaran harian</p><p className="mt-1 text-lg font-bold">{rupiah.format(remaining)}</p></div>
              </div>
              <ul className="mt-4 space-y-2">
                {picks.slice(0, 5).map((entry) => (
                  <li key={entry.item.id} className="flex items-center gap-3 rounded-2xl border border-[#DCE4D6] p-3 text-[#143326]">
                    <span aria-hidden="true" className="grid size-10 place-items-center rounded-xl bg-[#F3F7EF] text-xl">🥬</span>
                    <span className="min-w-0 flex-1"><b className="block truncate text-sm">{entry.item.name}</b><span className="text-xs text-[#66776A]">{entry.quantity} {entry.item.unit}</span></span>
                    <b className="text-sm">{rupiah.format(entry.estimatedCost)}</b>
                  </li>
                ))}
              </ul>
              {picks.length > 5 ? <p className="mt-3 text-xs text-[#66776A]">+{picks.length - 5} pilihan pangan lainnya.</p> : null}
              <p className="mt-3 text-xs text-[#66776A]">Mode {saved.mode === "ekonomis" ? "Ekonomis" : "Variatif"}. Data harga merupakan simulasi lokal.</p>
              <Link href="/dashboard/rekomendasi" className={`${button} mt-4 w-full`}>Buka rekomendasi</Link>
            </>
          ) : (
            <Empty text="Jalankan sistem rekomendasi untuk melihat pilihan pangan di sini." href="/dashboard/rekomendasi" action="Hasilkan rekomendasi" />
          )}
        </article>
      </section>

      {saved?.status === "success" && !isStale && total > 0 ? (
        <section className={card}>
          <Heading title="Distribusi anggaran keranjang pangan" text="Biaya tiap kelompok dari rekomendasi terakhir." />
          <Distribution items={basket} />
        </section>
      ) : null}

      <section className="rounded-[28px] bg-[#143326] p-6 text-white sm:p-8">
        <div className="flex flex-col items-center gap-4 sm:flex-row">
          <Mascot />
          <div>
            <h2 className="text-2xl font-extrabold">Tips belanja hemat dari Si Nasi</h2>
            <p className="mt-1 text-sm text-[#DCE9D8]">Kebiasaan kecil yang membantu menjaga anggaran dapur.</p>
          </div>
        </div>
        <ul className="mt-5 grid gap-3 md:grid-cols-3">
          {[
            ["📝", "Catat sebelum belanja", "Bawa daftar belanja dan patuhi isinya."],
            ["🧊", "Cek isi dapur dulu", "Pakai bahan yang sudah ada sebelum membeli lagi."],
            ["🌽", "Pilih bahan musiman", "Bahan yang sedang panen biasanya lebih terjangkau."],
          ].map(([icon, title, text]) => (
            <li key={title} className="rounded-3xl bg-[#F5EFE6] p-5 text-[#143326]">
              <span aria-hidden="true" className="text-4xl">{icon}</span>
              <h3 className="mt-3 font-bold">{title}</h3>
              <p className="mt-1 text-sm leading-6 text-[#52685A]">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-[28px] bg-[#E3EEDE] p-5 sm:p-7">
        <Heading title="Dampak yang diharapkan" text="Pengelolaan pangan yang lebih terarah sesuai keterbatasan anggaran." />
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {[
            ["💰", "Efisiensi anggaran", "Membantu menyusun pilihan pangan sesuai batas anggaran."],
            ["🥗", "Keberagaman pangan", "Mendorong pertimbangan beberapa kelompok pangan."],
            ["✨", "Keputusan adaptif", "Menyesuaikan dengan profil, preferensi, lokasi, dan anggaran."],
          ].map(([icon, title, text]) => (
            <article key={title} className="rounded-3xl bg-white p-5">
              <span aria-hidden="true" className="text-4xl">{icon}</span>
              <h3 className="mt-3 font-bold text-[#143326]">{title}</h3>
              <p className="mt-1 text-sm leading-6 text-[#66776A]">{text}</p>
            </article>
          ))}
        </div>
        <p className="mt-4 text-xs text-[#52685A]">Dampak di atas merupakan tujuan yang diharapkan, bukan hasil pengukuran aktual.</p>
      </section>
    </div>
  );
}
