
"use client";

import { useState } from "react";
import Link from "next/link";
import { HouseholdLocationForm } from "@/features/household/location-form";

const REGION_IMPACT_TABS = [
  {
    id: "harga",
    label: "Patokan Harga",
    badge: "Kalibrasi Pangan",
    icon: "◈",
    summary:
      "Menyesuaikan estimasi belanja bahan pokok, beras, protein, dan kebutuhan harian berdasarkan konteks harga wilayah.",
    example:
      "Contoh: perbedaan biaya pangan antarkota dapat menjadi pertimbangan dalam proyeksi anggaran bulanan.",
    benefit: "Estimasi biaya pangan",
  },
  {
    id: "tabungan",
    label: "Dana Darurat",
    badge: "Target Keamanan",
    icon: "◇",
    summary:
      "Memberikan konteks biaya hidup wilayah untuk membantu menentukan kebutuhan dana cadangan rumah tangga.",
    example:
      "Contoh: perbedaan biaya hidup dapat dipertimbangkan ketika menyusun target dana darurat.",
    benefit: "Perencanaan cadangan",
  },
  {
    id: "simulasi",
    label: "Simulasi Anggaran",
    badge: "Analisis Wilayah",
    icon: "⌁",
    summary:
      "Menjadi konteks tambahan untuk membandingkan rencana alokasi dengan realisasi pengeluaran rumah tangga.",
    example:
      "Contoh: membantu mengevaluasi kemungkinan pengaruh perubahan harga lokal terhadap varians anggaran.",
    benefit: "Evaluasi anggaran",
  },
] as const;

const LOCATION_STEPS = [
  {
    number: "01",
    title: "Pilih Provinsi",
    description: "Tentukan wilayah administratif tempat rumah tangga berada.",
    icon: "⌖",
  },
  {
    number: "02",
    title: "Pilih Kabupaten/Kota",
    description: "Tentukan wilayah yang lebih spesifik untuk konteks lokal.",
    icon: "◈",
  },
  {
    number: "03",
    title: "Gunakan Konteks Wilayah",
    description: "Informasi lokasi menjadi acuan untuk analisis dan rekomendasi.",
    icon: "✳",
  },
] as const;

function LocationMascot() {
  return (
    <div className="relative mx-auto flex h-[260px] w-[260px] items-center justify-center sm:h-[300px] sm:w-[300px]">
      {/* Orbit */}
      <div className="absolute inset-3 rounded-full border border-white/10" />
      <div className="absolute inset-9 rounded-full border border-dashed border-[#B9D1B0]/25 loc-orbit" />

      {/* Decorative dots */}
      <span className="absolute left-7 top-16 h-2.5 w-2.5 rounded-full bg-[#B9D1B0] loc-float" />
      <span className="absolute right-8 top-12 h-2 w-2 rounded-full bg-[#E8D9A9] loc-float-delay" />
      <span className="absolute bottom-12 left-10 h-2 w-2 rounded-full bg-[#A5C29B] loc-float-delay" />
      <span className="absolute bottom-16 right-9 text-xl text-[#E8D9A9] loc-float">
        ✦
      </span>

      {/* Mascot */}
      <div className="relative z-10 loc-float">
        <svg
          viewBox="0 0 300 300"
          className="h-[225px] w-[225px] drop-shadow-[0_20px_25px_rgba(0,0,0,0.18)] sm:h-[265px] sm:w-[265px]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="Maskot daun RASIONAL membawa penanda lokasi"
        >
          <ellipse cx="150" cy="270" rx="72" ry="9" fill="#092719" opacity=".35" />

          {/* Leaf */}
          <path
            d="M151 43C207 54 226 104 196 141C177 166 145 169 122 145C91 114 113 65 151 43Z"
            fill="#A9C99A"
            stroke="#D7E8CC"
            strokeWidth="3"
          />
          <path
            d="M151 53C150 85 155 115 177 142"
            stroke="#E0EED5"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Body */}
          <path
            d="M105 143C105 119 124 105 151 105C179 105 198 123 198 149V222H105V143Z"
            fill="#F2EEDC"
            stroke="#DCE3D1"
            strokeWidth="3"
          />

          {/* Arms */}
          <path
            d="M108 160C90 171 87 188 99 201"
            stroke="#F2EEDC"
            strokeWidth="15"
            strokeLinecap="round"
          />
          <path
            d="M194 160C212 170 215 188 204 201"
            stroke="#F2EEDC"
            strokeWidth="15"
            strokeLinecap="round"
          />

          {/* Face */}
          <ellipse cx="135" cy="151" rx="4" ry="5" fill="#294936" />
          <ellipse cx="169" cy="151" rx="4" ry="5" fill="#294936" />
          <path
            d="M143 164Q152 173 161 164"
            stroke="#294936"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <ellipse cx="124" cy="163" rx="8" ry="4" fill="#D99D87" opacity=".65" />
          <ellipse cx="181" cy="163" rx="8" ry="4" fill="#D99D87" opacity=".65" />

          {/* Location pin */}
          <path
            d="M151 182C136 182 126 193 126 207C126 224 151 247 151 247C151 247 176 224 176 207C176 193 166 182 151 182Z"
            fill="#315C40"
            stroke="#E0EAD7"
            strokeWidth="2.5"
          />
          <circle cx="151" cy="207" r="9" fill="#E8D9A9" />
          <circle cx="151" cy="207" r="4" fill="#315C40" />

          {/* Feet */}
          <path
            d="M127 245V255M175 245V255"
            stroke="#F2EEDC"
            strokeWidth="13"
            strokeLinecap="round"
          />
          <path
            d="M115 260H138M164 260H187"
            stroke="#D4DEC9"
            strokeWidth="8"
            strokeLinecap="round"
          />

          {/* Star */}
          <path
            d="M219 91L224 102L235 107L224 112L219 123L214 112L203 107L214 102L219 91Z"
            fill="#E8D9A9"
          />
        </svg>
      </div>

      {/* Bubble */}
      <div className="absolute -right-1 bottom-10 rounded-2xl border border-[#E0E8D9] bg-[#FCFAF6] px-3 py-2 shadow-lg loc-float-delay">
        <p className="text-[9px] font-bold text-[#315C40]">
          📍 Regional Context
        </p>
        <p className="mt-0.5 text-[8px] text-[#879487]">
          Kenali wilayahmu!
        </p>
      </div>
    </div>
  );
}

export default function HouseholdLocationPage() {
  const [activeTabId, setActiveTabId] =
    useState<(typeof REGION_IMPACT_TABS)[number]["id"]>("harga");

  const activeTab =
    REGION_IMPACT_TABS.find((tab) => tab.id === activeTabId) ??
    REGION_IMPACT_TABS[0];

  return (
    <main className="min-h-screen overflow-hidden bg-[#f5efe6] text-[#143326] selection:bg-[#1b4332]/15">
      <style>{`
        @keyframes locFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-11px); }
        }

        @keyframes locOrbit {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes locFadeUp {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes locTabIn {
          from { opacity: 0; transform: translateY(7px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .loc-float {
          animation: locFloat 5s ease-in-out infinite;
        }

        .loc-float-delay {
          animation: locFloat 5s ease-in-out 1.2s infinite;
        }

        .loc-orbit {
          animation: locOrbit 40s linear infinite;
        }

        .loc-reveal {
          animation: locFadeUp .65s cubic-bezier(.22,1,.36,1) both;
        }

        .loc-reveal-1 { animation-delay: 80ms; }
        .loc-reveal-2 { animation-delay: 150ms; }

        .loc-tab-panel {
          animation: locTabIn .3s cubic-bezier(.22,1,.36,1) both;
        }

        .loc-card {
          transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease;
        }

        .loc-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 16px 35px -22px rgba(20,51,38,.3);
          border-color: rgba(20,51,38,.25);
        }

        @media (prefers-reduced-motion: reduce) {
          .loc-float, .loc-float-delay, .loc-orbit, .loc-reveal, .loc-tab-panel {
            animation: none !important;
          }
          .loc-card { transition: none !important; }
        }
      `}</style>

      <div className="mx-auto w-full max-w-[1440px] space-y-8 px-4 py-6 sm:px-6 lg:px-10 lg:py-9">

        {/* Navigation */}
        <div className="loc-reveal flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <nav aria-label="Breadcrumb" className="text-xs font-medium text-[#4f685c]">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/dashboard" className="transition hover:text-[#143326]">
                  Dashboard
                </Link>
              </li>
              <li className="text-[#B9C1B8]">/</li>
              <li>
                <Link href="/household" className="transition hover:text-[#143326]">
                  Rumah Tangga
                </Link>
              </li>
              <li className="text-[#B9C1B8]">/</li>
              <li aria-current="page" className="font-bold text-[#143326]">
                Lokasi Wilayah
              </li>
            </ol>
          </nav>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/household/budget"
              className="rounded-xl border border-[#143326]/15 bg-[#FCFAF6] px-4 py-2.5 text-xs font-semibold text-[#143326] transition hover:bg-white"
            >
              Pengelolaan Anggaran
            </Link>
            <Link
              href="/planning/budget-analytics"
              className="group inline-flex items-center gap-2 rounded-xl bg-[#143326] px-4 py-2.5 text-xs font-semibold text-[#FCFAF6] transition hover:bg-[#1e4a38]"
            >
              Analisis Anggaran
              <span className="transition-transform group-hover:translate-x-1">↗</span>
            </Link>
          </div>
        </div>

        {/* Hero */}
        <header className="loc-reveal loc-reveal-1 relative overflow-hidden rounded-[30px] bg-[#143326] shadow-[0_16px_45px_rgba(20,51,38,.13)]">
          <div className="pointer-events-none absolute -right-24 -top-36 h-[420px] w-[420px] rounded-full border border-white/[.07]" />
          <div className="pointer-events-none absolute -right-10 -top-24 h-[310px] w-[310px] rounded-full border border-white/[.07]" />
          <div className="pointer-events-none absolute bottom-0 left-0 h-72 w-96 rounded-full bg-[#83A98A]/10 blur-[90px]" />

          <div className="relative grid items-center gap-4 px-6 py-8 sm:px-10 sm:py-10 lg:grid-cols-[1.15fr_.85fr] lg:px-14 lg:py-12">
            <div className="relative z-10 max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[.08] px-3.5 py-2">
                <span className="h-2 w-2 rounded-full bg-[#A9C99A]" />
                <span className="text-[10px] font-bold uppercase tracking-[.18em] text-[#D1E3CD]">
                  RASIONAL 7.0 · REGIONAL INTELLIGENCE
                </span>
              </div>

              <p className="mt-7 text-[11px] font-bold uppercase tracking-[.22em] text-[#B9D1B0]">
                HOUSEHOLD LOCATION SETTINGS
              </p>

              <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-[46px]">
                Kenali Wilayah,
                <br />
                <span className="text-[#C4DAB8]">
                  Pahami Kebutuhanmu
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-sm leading-7 text-[#E1EADF] sm:text-base">
                Atur lokasi rumah tangga untuk memberikan konteks wilayah
                dalam estimasi harga pangan, perencanaan anggaran, dan
                rekomendasi konsumsi.
              </p>

              <div className="mt-7 flex flex-wrap gap-2">
                {[
                  "⌖ Konteks Wilayah",
                  "◈ Referensi Harga",
                  "✳ Analisis Anggaran",
                ].map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-white/15 bg-white/[.07] px-3 py-2 text-[10px] font-medium text-[#E0EBDD] transition hover:bg-white/[.13]"
                  >
                    {item}
                  </span>
                ))}
              </div>

              <div className="mt-8 flex items-center gap-3 border-t border-white/15 pt-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DCE9D5] text-lg text-[#244B33]">
                  ✳
                </span>
                <div>
                  <p className="text-xs font-semibold text-white">
                    Set lokasi rumah tanggamu
                  </p>
                  <p className="mt-1 text-[10px] text-[#C5D6C6]">
                    Informasi wilayah sebagai konteks perencanaan.
                  </p>
                </div>
              </div>
            </div>

            <div className="relative z-10 hidden items-center justify-center lg:flex">
              <LocationMascot />
            </div>
          </div>

          <div className="h-1 bg-gradient-to-r from-[#91B58D] via-[#E8D9A9] to-[#91B58D]" />
        </header>

        {/* Mobile mascot */}
        <div className="loc-reveal flex justify-center overflow-hidden rounded-[24px] border border-[#E4E9DE] bg-[#E9EFE4] py-1 lg:hidden">
          <div className="scale-[.85]">
            <LocationMascot />
          </div>
        </div>

        {/* Section introduction */}
        <section className="loc-reveal loc-reveal-2">
          <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#82977D]">
            LOCATION CONFIGURATION
          </p>
          <div className="mt-1 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-xl font-bold text-[#24432F] sm:text-2xl">
                Atur Lokasi Rumah Tangga
              </h2>
              <p className="mt-1 text-xs leading-6 text-[#718176]">
                Pilih wilayah administratif sesuai tempat tinggal rumah tangga.
              </p>
            </div>
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#143326]/10 bg-[#FCFAF6] px-3 py-2 text-[10px] font-semibold text-[#47654E]">
              <span className="h-2 w-2 rounded-full bg-[#729B72]" />
              Pengaturan wilayah
            </span>
          </div>
        </section>

        {/* Main content */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">

          {/* Location form */}
          <section
            aria-label="Formulir lokasi rumah tangga"
            className="loc-card rounded-[26px] border border-[#143326]/10 bg-white p-5 shadow-[0_5px_25px_rgba(20,51,38,.035)] sm:p-8 lg:col-span-7"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#143326]/10 pb-5">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F0EC] text-lg text-[#315C40]">
                  ⌖
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[#143326]">
                    Informasi Wilayah
                  </h3>
                  <p className="mt-1 text-[10px] text-[#829087]">
                    Data lokasi tempat tinggal
                  </p>
                </div>
              </div>

              <span className="rounded-full bg-[#F5EFE6] px-3 py-1.5 text-[10px] font-bold text-[#47654E]">
                FORMULIR
              </span>
            </div>

            <div className="my-5 flex items-start gap-3 rounded-2xl border border-[#DCE7DA] bg-[#F2F6EF] p-4">
              <span className="text-lg text-[#547C57]">ⓘ</span>
              <p className="text-[11px] leading-6 text-[#58705C]">
                Pilih provinsi dan kabupaten/kota sesuai domisili rumah
                tangga. Pastikan wilayah yang dipilih sudah benar sebelum
                menyimpan perubahan.
              </p>
            </div>

            <HouseholdLocationForm />
          </section>

          {/* Sidebar */}
          <aside className="space-y-5 lg:sticky lg:top-6 lg:col-span-5">

            {/* Interactive impact tabs */}
            <section className="loc-card rounded-[26px] border border-[#143326]/10 bg-[#FCFAF6] p-5 shadow-[0_5px_25px_rgba(20,51,38,.035)] sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#82977D]">
                    REGIONAL IMPACT
                  </p>
                  <h3 className="mt-1 text-base font-bold text-[#143326]">
                    Dampak Pemilihan Lokasi
                  </h3>
                </div>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E8F0EC] text-lg text-[#315C40]">
                  ◈
                </span>
              </div>

              <div
                role="tablist"
                aria-label="Kategori dampak lokasi"
                className="mt-5 grid grid-cols-3 gap-1 rounded-2xl bg-[#F0EADF] p-1"
              >
                {REGION_IMPACT_TABS.map((tab) => {
                  const selected = tab.id === activeTabId;

                  return (
                    <button
                      key={tab.id}
                      id={`region-tab-${tab.id}`}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-controls="region-impact-panel"
                      onClick={() => setActiveTabId(tab.id)}
                      className={`rounded-xl px-1.5 py-3 text-[10px] font-semibold transition-all duration-200 sm:px-2 ${
                        selected
                          ? "bg-[#143326] text-[#FCFAF6] shadow-sm"
                          : "text-[#617367] hover:bg-white/70 hover:text-[#143326]"
                      }`}
                    >
                      <span className="block text-base">{tab.icon}</span>
                      <span className="mt-1 block">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <div
                key={activeTab.id}
                id="region-impact-panel"
                role="tabpanel"
                aria-labelledby={`region-tab-${activeTab.id}`}
                className="loc-tab-panel mt-5"
              >
                <span className="inline-flex rounded-full bg-[#E7EEE3] px-3 py-1 text-[10px] font-bold text-[#416548]">
                  {activeTab.badge}
                </span>

                <p className="mt-3 text-sm leading-7 text-[#355143]">
                  {activeTab.summary}
                </p>

                <div className="mt-4 rounded-2xl border border-[#143326]/10 bg-white p-4">
                  <p className="text-[9px] font-bold uppercase tracking-wider text-[#82977D]">
                    CONTOH PENERAPAN
                  </p>
                  <p className="mt-2 text-[11px] leading-6 text-[#64776A]">
                    {activeTab.example}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between rounded-xl bg-[#E8F0EC] px-4 py-3">
                  <span className="text-[10px] font-medium text-[#55705D]">
                    Manfaat
                  </span>
                  <span className="text-[10px] font-bold text-[#315C40]">
                    {activeTab.benefit}
                  </span>
                </div>
              </div>
            </section>

            {/* Data security */}
            <section className="rounded-[26px] bg-[#143326] p-5 text-[#FCFAF6] shadow-sm sm:p-6">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-lg">
                  ◉
                </span>
                <div>
                  <h3 className="text-sm font-bold text-white">
                    Keamanan Data
                  </h3>
                  <p className="mt-1 text-[10px] text-[#B9D1C0]">
                    Informasi pengaturan wilayah
                  </p>
                </div>
              </div>
              <p className="mt-4 text-[11px] leading-6 text-[#E0EBDD]">
                Perubahan provinsi atau kabupaten/kota tidak menghapus
                riwayat transaksi sebelumnya. Pengaturan baru digunakan
                sebagai acuan evaluasi berikutnya.
              </p>
            </section>
          </aside>
        </div>

        {/* How it works */}
        <section className="loc-reveal pt-2">
          <div className="mb-5">
            <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#82977D]">
              HOW IT WORKS
            </p>
            <h2 className="mt-1 text-xl font-bold text-[#24432F] sm:text-2xl">
              Dari Lokasi Menjadi Konteks Analisis
            </h2>
            <p className="mt-1 text-xs leading-6 text-[#829087]">
              Tahapan penggunaan informasi wilayah dalam sistem RASIONAL 7.0.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {LOCATION_STEPS.map((step, index) => (
              <div
                key={step.number}
                className="loc-card relative rounded-[22px] border border-[#143326]/10 bg-white p-5 sm:p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E8F0EC] text-xl text-[#315C40]">
                    {step.icon}
                  </span>
                  <span className="text-xs font-bold tracking-widest text-[#A4B2A2]">
                    {step.number}
                  </span>
                </div>

                <h3 className="mt-5 text-sm font-bold text-[#294631]">
                  {step.title}
                </h3>
                <p className="mt-2 text-[11px] leading-6 text-[#829087]">
                  {step.description}
                </p>

                {index !== 2 && (
                  <span className="absolute -right-3 top-1/2 z-10 hidden h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border border-[#DCE5D9] bg-[#F5EFE6] text-xs text-[#55705D] md:flex">
                    →
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Bottom navigation */}
        <section className="loc-card flex flex-col gap-4 rounded-[24px] border border-[#DDE5D9] bg-[#E9EFE4] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#789078]">
              NEXT STEP
            </p>
            <h3 className="mt-1 text-base font-bold text-[#294631]">
              Lanjutkan pengaturan anggaran
            </h3>
            <p className="mt-1 text-[11px] leading-5 text-[#718273]">
              Atur alokasi kebutuhan rumah tangga setelah menentukan konteks wilayah.
            </p>
          </div>

          <Link
            href="/household/budget"
            className="inline-flex shrink-0 items-center justify-center gap-3 rounded-xl bg-[#143326] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#24543B]"
          >
            Pengelolaan Anggaran
            <span>→</span>
          </Link>
        </section>

        {/* Footer */}
        <footer className="flex flex-col gap-2 border-t border-[#143326]/10 pt-5 text-[10px] text-[#99A197] sm:flex-row sm:items-center sm:justify-between">
          <p>RASIONAL 7.0 · Regional Intelligence</p>
          <p>Memahami wilayah untuk perencanaan rumah tangga.</p>
        </footer>
      </div>
    </main>
  );
}
