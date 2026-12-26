
import type { Metadata } from "next";
import Link from "next/link";
import { RecommendationExperience } from "@/features/recommendation/recommendation-experience";

export const metadata: Metadata = {
  title: "Rekomendasi Pangan — RASIONAL 7.0",
  description:
    "Rekomendasi pangan adaptif berbasis profil, lokasi, preferensi, dan anggaran rumah tangga.",
};

function FoodMascot() {
  return (
    <div className="relative mx-auto flex h-[250px] w-[250px] items-center justify-center sm:h-[310px] sm:w-[310px]">
      {/* Decorative orbit */}
      <div className="absolute inset-2 rounded-full border border-[#A9C7A5]/20" />
      <div className="absolute inset-7 rounded-full border border-dashed border-[#A9C7A5]/25 rasional-spin" />

      {/* Floating decorative dots */}
      <span className="absolute left-8 top-12 h-3 w-3 rounded-full bg-[#BBD5A9] rasional-float" />
      <span className="absolute right-7 top-20 h-2 w-2 rounded-full bg-[#E8D9A9] rasional-float-delay" />
      <span className="absolute bottom-12 left-12 h-2.5 w-2.5 rounded-full bg-[#91B58D] rasional-float-delay" />

      {/* Small decorative leaf */}
      <div className="absolute right-5 top-5 rotate-[-25deg] text-3xl rasional-float">
        ✦
      </div>
      <div className="absolute bottom-8 right-8 rotate-12 text-xl text-[#E6D9A9] rasional-float-delay">
        ✧
      </div>

      {/* Mascot */}
      <div className="relative z-10 rasional-float">
        <svg
          viewBox="0 0 300 300"
          className="h-[220px] w-[220px] drop-shadow-[0_20px_25px_rgba(0,0,0,0.18)] sm:h-[270px] sm:w-[270px]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="Maskot RASIONAL berupa karakter daun yang membawa keranjang pangan"
        >
          {/* Shadow */}
          <ellipse cx="150" cy="267" rx="76" ry="11" fill="#0A281A" opacity=".35" />

          {/* Back leaf */}
          <path
            d="M147 79C117 38 77 48 69 79C60 111 98 132 140 118"
            fill="#83AD79"
            stroke="#B9D4A9"
            strokeWidth="3"
          />
          <path d="M77 75C99 89 118 102 140 116" stroke="#D5E8C9" strokeWidth="2" strokeLinecap="round" />

          {/* Main leaf body */}
          <path
            d="M150 39C205 55 225 106 196 144C178 168 145 169 121 146C91 116 112 66 150 39Z"
            fill="#A9C99A"
            stroke="#D4E7C6"
            strokeWidth="3"
          />
          <path
            d="M148 48C151 84 157 114 175 143"
            stroke="#E1EFD7"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Body */}
          <path
            d="M104 145C104 117 125 101 151 101C179 101 199 121 199 149V220H104V145Z"
            fill="#F2EEDC"
            stroke="#D8DEC9"
            strokeWidth="3"
          />

          {/* Arms */}
          <path
            d="M108 155C88 165 83 185 94 199"
            stroke="#F2EEDC"
            strokeWidth="15"
            strokeLinecap="round"
          />
          <path
            d="M195 155C214 166 219 184 207 198"
            stroke="#F2EEDC"
            strokeWidth="15"
            strokeLinecap="round"
          />

          {/* Face */}
          <ellipse cx="135" cy="151" rx="4" ry="5" fill="#294936" />
          <ellipse cx="169" cy="151" rx="4" ry="5" fill="#294936" />
          <path
            d="M143 163Q152 172 161 163"
            stroke="#294936"
            strokeWidth="2.8"
            strokeLinecap="round"
          />

          {/* Blush */}
          <ellipse cx="124" cy="163" rx="8" ry="4" fill="#D99D87" opacity=".65" />
          <ellipse cx="181" cy="163" rx="8" ry="4" fill="#D99D87" opacity=".65" />

          {/* Basket */}
          <path
            d="M112 190H190L180 244H123L112 190Z"
            fill="#C89D68"
            stroke="#E4C49B"
            strokeWidth="3"
          />
          <path d="M117 205H185M120 220H182M123 235H179" stroke="#F2D7AF" strokeWidth="3" />

          {/* Basket handle */}
          <path
            d="M124 192C126 161 177 161 179 192"
            stroke="#E6C69B"
            strokeWidth="7"
            strokeLinecap="round"
          />

          {/* Vegetables */}
          <path d="M127 189C112 174 118 157 133 164C141 149 157 161 149 179L139 193Z" fill="#729E61" />
          <path d="M151 190C144 174 157 155 168 167C180 160 188 179 173 192Z" fill="#A7C78C" />
          <path d="M154 180L168 168" stroke="#D8E9C8" strokeWidth="2" />

          {/* Feet */}
          <path d="M127 244V254M175 244V254" stroke="#F2EEDC" strokeWidth="13" strokeLinecap="round" />
          <path d="M115 259H138M164 259H187" stroke="#D4DEC9" strokeWidth="8" strokeLinecap="round" />

          {/* Star */}
          <path
            d="M224 91L229 102L240 107L229 112L224 123L219 112L208 107L219 102L224 91Z"
            fill="#E7D6A0"
          />
        </svg>
      </div>

      {/* Floating info bubble */}
      <div className="absolute -right-1 bottom-12 rounded-2xl border border-[#E0E8D9] bg-[#FBFCF6] px-3 py-2 shadow-lg rasional-float-delay">
        <p className="text-[9px] font-bold text-[#34583C]">
          ✦ Smart Food AI
        </p>
        <p className="mt-0.5 text-[8px] text-[#879487]">
          Siap membantu!
        </p>
      </div>
    </div>
  );
}

export default function RecommendationPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#F7F7F0]">
      <style>{`
        @keyframes rasionalFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-12px); }
        }

        @keyframes rasionalSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes rasionalFade {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .rasional-float {
          animation: rasionalFloat 5s ease-in-out infinite;
        }

        .rasional-float-delay {
          animation: rasionalFloat 5s ease-in-out 1.2s infinite;
        }

        .rasional-spin {
          animation: rasionalSpin 35s linear infinite;
        }

        .rasional-enter {
          animation: rasionalFade .8s ease-out both;
        }

        @media (prefers-reduced-motion: reduce) {
          .rasional-float,
          .rasional-float-delay,
          .rasional-spin,
          .rasional-enter {
            animation: none !important;
          }
        }
      `}</style>

      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-10 lg:py-9">

        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6 rasional-enter">
          <ol className="flex flex-wrap items-center gap-2 text-xs font-medium">
            <li>
              <Link
                href="/dashboard"
                className="text-[#829087] transition hover:text-[#183D2B]"
              >
                Dashboard
              </Link>
            </li>
            <li className="text-[#B9C1B8]">/</li>
            <li>
              <Link
                href="/household"
                className="text-[#829087] transition hover:text-[#183D2B]"
              >
                Rumah Tangga
              </Link>
            </li>
            <li className="text-[#B9C1B8]">/</li>
            <li aria-current="page" className="font-semibold text-[#34583C]">
              Rekomendasi Pangan
            </li>
          </ol>
        </nav>

        {/* Hero Section */}
        <section className="relative overflow-hidden rounded-[30px] bg-[#183D2B] shadow-[0_15px_45px_rgba(24,61,43,0.13)] rasional-enter">

          {/* Background decoration */}
          <div className="pointer-events-none absolute -right-24 -top-40 h-[420px] w-[420px] rounded-full border border-white/[0.07]" />
          <div className="pointer-events-none absolute -right-10 -top-24 h-[320px] w-[320px] rounded-full border border-white/[0.07]" />
          <div className="pointer-events-none absolute bottom-0 left-0 h-64 w-96 rounded-full bg-[#6D9872]/10 blur-[90px]" />

          <div className="relative grid items-center gap-5 px-6 py-8 sm:px-10 sm:py-10 lg:grid-cols-[1.2fr_0.8fr] lg:px-14 lg:py-12">

            {/* Hero content */}
            <div className="relative z-10 max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3.5 py-2">
                <span className="h-2 w-2 rounded-full bg-[#A9C99A] shadow-[0_0_10px_rgba(169,201,154,0.6)]" />
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#D1E3CD]">
                  RASIONAL AI · FOOD INTELLIGENCE
                </span>
              </div>

              <p className="mt-7 text-[11px] font-bold uppercase tracking-[0.22em] text-[#A9C99A]">
                SMART FOOD RECOMMENDATION
              </p>

              <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-[48px]">
                Temukan Pangan
                <br />
                <span className="text-[#BDD5AE]">
                  yang Tepat untukmu
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-sm leading-7 text-[#D7E3D6] sm:text-base">
                Rekomendasi pangan yang mempertimbangkan kebutuhan rumah
                tangga, preferensi konsumsi, kondisi wilayah, dan anggaran.
                Lebih terarah, lebih efisien, dan sesuai kebutuhan.
              </p>

              {/* Feature tags */}
              <div className="mt-7 flex flex-wrap gap-2">
                {[
                  "✦ Berbasis Anggaran",
                  "⌖ Konteks Wilayah",
                  "♡ Preferensi Pangan",
                ].map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-white/15 bg-white/[0.07] px-3 py-2 text-[10px] font-medium text-[#E0EBDD] transition hover:border-[#A9C99A]/60 hover:bg-white/[0.12]"
                  >
                    {item}
                  </span>
                ))}
              </div>

              {/* Small note */}
              <div className="mt-9 flex items-center gap-3 border-t border-white/15 pt-5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#DCE9D5] text-base text-[#244B33]">
                  ✳
                </div>
                <div>
                  <p className="text-xs font-semibold text-white">
                    Rekomendasi yang lebih relevan
                  </p>
                  <p className="mt-1 text-[10px] text-[#B8CBB9]">
                    Disesuaikan dengan profil dan kondisi rumah tangga.
                  </p>
                </div>
              </div>
            </div>

            {/* Animated mascot */}
            <div className="relative z-10 hidden items-center justify-center lg:flex">
              <FoodMascot />
            </div>
          </div>

          {/* Bottom accent */}
          <div className="h-1 w-full bg-gradient-to-r from-[#91B58D] via-[#D6DDBB] to-[#91B58D]" />
        </section>

        {/* Mobile mascot */}
        <div className="mt-5 flex justify-center overflow-hidden rounded-[24px] border border-[#E4E9DE] bg-[#EDF2E8] py-3 lg:hidden">
          <div className="scale-[0.82]">
            <FoodMascot />
          </div>
        </div>

        {/* Process information */}
        <section className="mt-9 rasional-enter">
          <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#82977D]">
                HOW IT WORKS
              </p>
              <h2 className="mt-1 text-xl font-bold text-[#24432F] sm:text-2xl">
                Bagaimana rekomendasi bekerja?
              </h2>
              <p className="mt-1 text-xs leading-5 text-[#879187]">
                Tiga tahapan untuk mendapatkan rekomendasi pangan yang sesuai.
              </p>
            </div>

            <span className="text-[10px] font-semibold text-[#82977D]">
              SMART & ADAPTIVE SYSTEM
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                number: "01",
                icon: "⌘",
                title: "Kenali Profil",
                description:
                  "Sistem mempertimbangkan informasi rumah tangga dan preferensi konsumsi.",
              },
              {
                number: "02",
                icon: "◈",
                title: "Analisis Kebutuhan",
                description:
                  "Anggaran dan konteks wilayah menjadi pertimbangan dalam proses rekomendasi.",
              },
              {
                number: "03",
                icon: "✳",
                title: "Hasil Rekomendasi",
                description:
                  "Dapatkan alternatif pangan yang relevan dengan kondisi rumah tangga.",
              },
            ].map((item) => (
              <div
                key={item.number}
                className="group rounded-[22px] border border-[#E4E9DE] bg-white p-5 shadow-[0_3px_18px_rgba(31,55,37,0.025)] transition duration-300 hover:-translate-y-1 hover:border-[#B7CCB0] hover:shadow-lg sm:p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EAF0E5] text-lg text-[#416748] transition group-hover:bg-[#183D2B] group-hover:text-white">
                    {item.icon}
                  </span>
                  <span className="text-xs font-bold tracking-widest text-[#A7B5A4]">
                    {item.number}
                  </span>
                </div>

                <h3 className="mt-5 text-sm font-bold text-[#2D4934]">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-6 text-[#879187]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Recommendation Experience */}
        <section className="mt-10 scroll-mt-6" id="recommendation-content">
          <div className="mb-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#82977D]">
              YOUR PERSONALIZED FOOD PLAN
            </p>
            <h2 className="mt-1 text-xl font-bold text-[#24432F] sm:text-2xl">
              Mulai Rekomendasi Pangan
            </h2>
            <p className="mt-1 text-xs leading-5 text-[#879187]">
              Lengkapi informasi yang diperlukan untuk memperoleh hasil rekomendasi.
            </p>
          </div>

          <div className="rounded-[24px] border border-[#E4E9DE] bg-white p-4 shadow-[0_4px_24px_rgba(31,55,37,0.035)] sm:p-7 lg:p-8">
            <RecommendationExperience />
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-10 flex flex-col gap-2 border-t border-[#E4E9DE] pt-5 text-[10px] text-[#99A197] sm:flex-row sm:items-center sm:justify-between">
          <p>RASIONAL 7.0 · Smart Household Food Recommendation</p>
          <p>Rekomendasi pangan adaptif untuk rumah tangga Indonesia.</p>
        </footer>
      </div>
    </main>
  );
}
