
import type { Metadata } from "next";
import Link from "next/link";
import { HouseholdBudgetForm } from "@/features/household/budget-form";

export const metadata: Metadata = {
  title: {
    default: "Pengelolaan Anggaran — RASIONAL 7.0",
    template: "%s | RASIONAL 7.0",
  },
  description:
    "Kelola anggaran rumah tangga dan alokasi konsumsi pangan secara adaptif melalui RASIONAL 7.0.",
};

function BudgetMascot() {
  return (
    <svg
      viewBox="0 0 320 290"
      className="h-full w-full"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Maskot kura-kura lucu penjaga anggaran dengan koin"
    >
      <ellipse cx="160" cy="263" rx="105" ry="12" fill="#143326" opacity=".09" />

      {/* Floating coins */}
      <g className="budget-coin">
        <circle cx="66" cy="87" r="23" fill="#E8D9A9" />
        <circle cx="66" cy="87" r="17" stroke="#B99C5C" strokeWidth="1.5" />
        <path
          d="M66 75V99M73 80H62C56 80 56 88 62 88H70C77 88 76 96 70 96H59"
          stroke="#8E7543"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </g>

      <g className="budget-coin budget-coin-delay">
        <circle cx="257" cy="104" r="15" fill="#D4E2CC" />
        <circle cx="257" cy="104" r="10" stroke="#769778" strokeWidth="1.5" />
        <path
          d="M257 98V110M261 100H255C252 100 252 104 255 104H259C263 104 262 108 259 108H253"
          stroke="#416648"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </g>

      {/* Turtle tail */}
      <path
        d="M230 199L252 212L231 222"
        fill="#739A76"
        stroke="#456D49"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* Legs */}
      <ellipse cx="108" cy="219" rx="24" ry="24" fill="#91B58D" />
      <ellipse cx="215" cy="219" rx="24" ry="24" fill="#91B58D" />
      <ellipse cx="108" cy="229" rx="13" ry="5" fill="#D5E3CB" />
      <ellipse cx="215" cy="229" rx="13" ry="5" fill="#D5E3CB" />

      {/* Shell */}
      <path
        d="M72 185C72 135 111 111 163 111C214 111 251 140 251 185C251 218 221 235 162 235C104 235 72 218 72 185Z"
        fill="#315D40"
        stroke="#234B33"
        strokeWidth="3"
      />
      <path
        d="M107 173C112 145 133 134 161 134C190 134 213 149 219 175C223 197 203 215 163 215C124 215 101 198 107 173Z"
        stroke="#7CA37B"
        strokeWidth="2"
      />
      <path
        d="M161 135V214M108 174L161 174L217 174M120 148L143 174L120 198M201 148L178 174L201 198"
        stroke="#7CA37B"
        strokeWidth="1.5"
        opacity=".8"
      />

      {/* Head */}
      <path
        d="M115 118C115 88 134 67 161 67C191 67 211 91 211 119C211 148 190 166 161 166C133 166 115 147 115 118Z"
        fill="#A9C99A"
        stroke="#638E68"
        strokeWidth="3"
      />

      {/* Cheeks */}
      <ellipse cx="136" cy="124" rx="9" ry="5" fill="#D98F83" opacity=".7" />
      <ellipse cx="187" cy="124" rx="9" ry="5" fill="#D98F83" opacity=".7" />

      {/* Eyes */}
      <ellipse cx="145" cy="110" rx="4.5" ry="6" fill="#294631" />
      <ellipse cx="178" cy="110" rx="4.5" ry="6" fill="#294631" />
      <circle cx="146.5" cy="108" r="1.5" fill="white" />
      <circle cx="179.5" cy="108" r="1.5" fill="white" />

      {/* Smile */}
      <path
        d="M151 128Q161 138 172 128"
        stroke="#31543A"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* Little hair */}
      <path
        d="M153 68C149 55 159 49 167 57C174 44 190 52 187 65"
        stroke="#638E68"
        strokeWidth="5"
        strokeLinecap="round"
      />

      {/* Small bag */}
      <rect x="130" y="174" width="61" height="39" rx="11" fill="#F0E8D5" />
      <path
        d="M149 176V170C149 160 171 160 171 170V176"
        stroke="#D4B879"
        strokeWidth="3"
      />
      <path
        d="M160 183V203M166 187H157C152 187 152 193 157 193H164C170 193 169 200 164 200H154"
        stroke="#416648"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Sparkles */}
      <path
        d="M272 155L276 164L285 168L276 172L272 181L268 172L259 168L268 164L272 155Z"
        fill="#D9BF7D"
      />
      <path
        d="M54 166L57 172L63 175L57 178L54 184L51 178L45 175L51 172L54 166Z"
        fill="#8DAF85"
      />
    </svg>
  );
}

const BUDGET_TIPS = [
  {
    id: "periode",
    number: "01",
    title: "Sesuaikan periode",
    description:
      "Gunakan siklus anggaran yang sesuai dengan tanggal gajian atau pemasukan utama rumah tangga.",
    icon: "◷",
  },
  {
    id: "prioritas",
    number: "02",
    title: "Dahulukan kebutuhan",
    description:
      "Pastikan kebutuhan pangan pokok dan kebutuhan rutin mendapat alokasi yang memadai.",
    icon: "✳",
  },
  {
    id: "cadangan",
    number: "03",
    title: "Sisihkan dana cadangan",
    description:
      "Sediakan ruang untuk perubahan harga pangan dan kebutuhan tidak terduga.",
    icon: "◇",
  },
];

export default function HouseholdBudgetPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#F5EFE6] text-[#143326]">
      <style>{`
        @keyframes budgetFade {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes budgetFloat {
          0%, 100% { transform: translateY(0) rotate(-2deg); }
          50% { transform: translateY(-10px) rotate(2deg); }
        }

        @keyframes budgetCoin {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-9px) rotate(12deg); }
        }

        @keyframes budgetShine {
          0% { transform: translateX(-120%); }
          100% { transform: translateX(120%); }
        }

        .budget-reveal {
          animation: budgetFade .65s cubic-bezier(.22,1,.36,1) both;
        }

        .budget-reveal-delay { animation-delay: 100ms; }
        .budget-mascot { animation: budgetFloat 5s ease-in-out infinite; }
        .budget-coin { transform-box: fill-box; transform-origin: center; animation: budgetCoin 3.5s ease-in-out infinite; }
        .budget-coin-delay { animation-delay: 1s; }

        .budget-card {
          transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease;
        }

        .budget-card:hover {
          transform: translateY(-3px);
          border-color: rgba(20,51,38,.22);
          box-shadow: 0 15px 35px -24px rgba(20,51,38,.28);
        }

        .budget-shine {
          position: relative;
          overflow: hidden;
        }

        .budget-shine::after {
          content: "";
          position: absolute;
          inset: 0;
          width: 45%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,.09), transparent);
          transform: translateX(-120%);
          animation: budgetShine 7s ease-in-out infinite;
          pointer-events: none;
        }

        @media (prefers-reduced-motion: reduce) {
          .budget-reveal, .budget-mascot, .budget-coin, .budget-shine::after {
            animation: none !important;
          }
          .budget-card { transition: none !important; }
        }
      `}</style>

      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-10 lg:py-9">

        {/* Top navigation */}
        <div className="budget-reveal mb-7 flex flex-wrap items-center justify-between gap-4">
          <nav aria-label="Breadcrumb" className="text-xs text-[#829087]">
            <ol className="flex items-center gap-2">
              <li>
                <Link href="/dashboard" className="hover:text-[#143326]">
                  Dashboard
                </Link>
              </li>
              <li>/</li>
              <li>
                <Link href="/household" className="hover:text-[#143326]">
                  Rumah Tangga
                </Link>
              </li>
              <li>/</li>
              <li className="font-bold text-[#31583A]">
                Anggaran
              </li>
            </ol>
          </nav>

          <Link
            href="/planning/budget-analytics"
            className="group inline-flex items-center gap-2 rounded-full border border-[#143326]/15 bg-[#FCFAF6] px-4 py-2.5 text-xs font-semibold text-[#31583A] transition hover:bg-white"
          >
            Buka analitik
            <span className="transition-transform group-hover:translate-x-1">↗</span>
          </Link>
        </div>

        {/* Editorial hero - intentionally different from location page */}
        <section className="budget-reveal relative mb-9 grid overflow-hidden rounded-[30px] border border-[#DFE4D8] bg-[#FCFAF6] shadow-[0_15px_45px_rgba(20,51,38,.055)] lg:grid-cols-[1.25fr_.75fr]">

          {/* Left content */}
          <div className="relative z-10 flex flex-col justify-center p-6 sm:p-9 lg:p-12">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#789B72]" />
              <span className="text-[10px] font-bold uppercase tracking-[.2em] text-[#718A70]">
                RASIONAL 7.0 · FINANCIAL PLANNING
              </span>
            </div>

            <p className="mt-8 text-xs font-bold uppercase tracking-[.18em] text-[#79947B]">
              HOUSEHOLD BUDGET MANAGEMENT
            </p>

            <h1 className="mt-3 max-w-xl text-3xl font-bold leading-tight tracking-tight text-[#143326] sm:text-4xl lg:text-[48px]">
              Setiap Rupiah
              <br />
              <span className="text-[#779777]">Punya Tujuan.</span>
            </h1>

            <p className="mt-5 max-w-lg text-sm leading-7 text-[#69796C]">
              Rencanakan keuangan rumah tangga dengan lebih terarah.
              Atur batas anggaran, tentukan prioritas pangan, dan
              bangun perencanaan yang sesuai kebutuhan.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#budget-form"
                className="inline-flex items-center gap-3 rounded-xl bg-[#183D2B] px-5 py-3 text-xs font-semibold text-white shadow-sm transition hover:bg-[#24543B]"
              >
                Mulai atur anggaran
                <span>↓</span>
              </a>
              <Link
                href="/household/location"
                className="inline-flex items-center gap-2 rounded-xl border border-[#DCE4D8] px-5 py-3 text-xs font-semibold text-[#45634A] transition hover:bg-[#F1F5EE]"
              >
                Atur lokasi
                <span>↗</span>
              </Link>
            </div>

            <div className="mt-10 grid max-w-md grid-cols-3 border-t border-[#E9EAE2] pt-5">
              <div>
                <p className="text-[9px] font-bold tracking-widest text-[#94A092]">01</p>
                <p className="mt-1 text-xs font-bold text-[#31583A]">Rencanakan</p>
              </div>
              <div className="border-l border-[#E9EAE2] pl-4">
                <p className="text-[9px] font-bold tracking-widest text-[#94A092]">02</p>
                <p className="mt-1 text-xs font-bold text-[#31583A]">Prioritaskan</p>
              </div>
              <div className="border-l border-[#E9EAE2] pl-4">
                <p className="text-[9px] font-bold tracking-widest text-[#94A092]">03</p>
                <p className="mt-1 text-xs font-bold text-[#31583A]">Evaluasi</p>
              </div>
            </div>
          </div>

          {/* Right illustration stage */}
          <div className="budget-shine relative flex min-h-[300px] items-center justify-center overflow-hidden bg-[#E9EFE4] p-7 sm:min-h-[380px] lg:min-h-[470px]">
            <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full border border-[#31583A]/10" />
            <div className="absolute -left-16 bottom-0 h-64 w-64 rounded-full border border-[#31583A]/10" />
            <div className="absolute right-10 top-10 text-3xl text-[#A8BC9F]">✳</div>
            <div className="absolute bottom-12 left-10 text-2xl text-[#C2A96B]">✦</div>

            {/* Budget notebook */}
            <div className="absolute right-8 top-12 z-0 hidden w-36 rotate-6 rounded-2xl border border-[#D5DECF] bg-[#FCFAF6] p-4 shadow-lg sm:block">
              <div className="mb-3 h-1.5 w-12 rounded-full bg-[#A8BC9F]" />
              <p className="text-[9px] font-bold text-[#31583A]">MY BUDGET</p>
              <div className="mt-3 space-y-2">
                <div className="h-1.5 w-full rounded-full bg-[#E6E9E0]" />
                <div className="h-1.5 w-4/5 rounded-full bg-[#E6E9E0]" />
                <div className="h-1.5 w-3/5 rounded-full bg-[#E6E9E0]" />
              </div>
              <div className="mt-3 flex gap-1">
                <span className="h-5 w-5 rounded-full bg-[#DCE8D7]" />
                <span className="h-5 w-5 rounded-full bg-[#E8D9A9]" />
                <span className="h-5 w-5 rounded-full bg-[#B7CCB0]" />
              </div>
            </div>

            <div className="absolute bottom-12 left-8 z-0 hidden w-32 -rotate-6 rounded-2xl border border-[#D5DECF] bg-white p-3 shadow-lg sm:block">
              <p className="text-[9px] font-bold text-[#78947A]">SAVING GOALS</p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#E9EFE4]">
                <div className="h-full w-3/4 rounded-full bg-[#729B72]" />
              </div>
              <p className="mt-2 text-[9px] font-semibold text-[#31583A]">Plan ahead ✨</p>
            </div>

            <div className="budget-mascot relative z-10 h-[270px] w-[290px] sm:h-[330px] sm:w-[350px]">
              <BudgetMascot />
            </div>

            {/* Speech bubble */}
            <div className="absolute bottom-5 right-5 z-20 rounded-2xl border border-[#D9E2D5] bg-[#FCFAF6] px-4 py-3 shadow-md sm:bottom-9 sm:right-9">
              <p className="text-[10px] font-bold text-[#31583A]">
                Hai, aku Bimo! 🐢
              </p>
              <p className="mt-1 text-[9px] text-[#829087]">
                Yuk, atur uang dengan bijak.
              </p>
            </div>
          </div>
        </section>

        {/* Form heading */}
        <section id="budget-form" className="scroll-mt-6">
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#82977D]">
                YOUR FINANCIAL WORKSPACE
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#143326]">
                Ruang Pengaturan Anggaran
              </h2>
              <p className="mt-1 text-xs leading-6 text-[#829087]">
                Lengkapi informasi berikut untuk menyusun rencana keuangan rumah tangga.
              </p>
            </div>
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#E8F0EC] px-3.5 py-2 text-[10px] font-semibold text-[#456B4A]">
              <span className="h-2 w-2 rounded-full bg-[#789B72]" />
              Konfigurasi anggaran
            </span>
          </div>

          <div className="grid items-start gap-6 lg:grid-cols-[1fr_300px]">

            {/* Main form */}
            <section className="min-w-0 overflow-hidden rounded-[26px] border border-[#E2E6DB] bg-[#FCFAF6] shadow-[0_8px_35px_rgba(20,51,38,.045)]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E9EAE2] px-5 py-5 sm:px-8">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F0EC] text-lg text-[#31583A]">
                    ◫
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-[#143326]">
                      Detail Anggaran
                    </h3>
                    <p className="mt-1 text-[10px] text-[#8A958B]">
                      Atur dana dan alokasi kebutuhan
                    </p>
                  </div>
                </div>
                <span className="rounded-lg bg-[#F0F1E8] px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider text-[#68816A]">
                  Budget setup
                </span>
              </div>

              <div className="p-5 sm:p-8">
                <HouseholdBudgetForm />
              </div>
            </section>

            {/* Companion sidebar */}
            <aside className="space-y-5">

              {/* Mascot companion */}
              <section className="overflow-hidden rounded-[25px] bg-[#183D2B] p-5 text-white shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-bold uppercase tracking-[.18em] text-[#B9D1B0]">
                    BIM0&apos;S NOTES
                  </span>
                  <span className="text-sm">🐢</span>
                </div>

                <h3 className="mt-4 text-base font-bold text-white">
                  Tips dari Bimo
                </h3>
                <p className="mt-2 text-[11px] leading-6 text-[#D5E2D5]">
                  Anggaran yang baik bukan tentang membatasi semua hal,
                  tetapi memastikan kebutuhan penting tetap terpenuhi.
                </p>

                <div className="mt-4 rounded-2xl border border-white/10 bg-white/[.07] p-3.5">
                  <p className="text-[10px] font-semibold text-[#E8D9A9]">
                    ✦ Prinsip sederhana
                  </p>
                  <p className="mt-1 text-[10px] leading-5 text-[#D5E2D5]">
                    Rencanakan kebutuhan terlebih dahulu, baru tentukan
                    ruang untuk pengeluaran lainnya.
                  </p>
                </div>
              </section>

              {/* Interactive accordion */}
              <section className="rounded-[25px] border border-[#E2E6DB] bg-white p-5 shadow-[0_5px_25px_rgba(20,51,38,.035)]">
                <p className="text-[9px] font-bold uppercase tracking-[.18em] text-[#82977D]">
                  SMART BUDGETING
                </p>
                <h3 className="mt-2 text-sm font-bold text-[#143326]">
                  Panduan mengatur anggaran
                </h3>
                <p className="mt-1 text-[10px] leading-5 text-[#89938A]">
                  Buka setiap panduan untuk membaca penjelasan.
                </p>

                <div className="mt-4 divide-y divide-[#EDF0E9]">
                  {BUDGET_TIPS.map((tip, index) => (
                    <details key={tip.id} className="group py-3" open={index === 0}>
                      <summary className="flex cursor-pointer list-none items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#EEF3EA] text-sm text-[#456B4A]">
                          {tip.icon}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[9px] font-bold text-[#91A08F]">
                            {tip.number}
                          </span>
                          <span className="mt-0.5 block text-xs font-semibold text-[#31513A]">
                            {tip.title}
                          </span>
                        </span>
                        <span className="text-sm text-[#789477] transition-transform group-open:rotate-180">
                          ⌄
                        </span>
                      </summary>
                      <p className="ml-11 mt-3 text-[10px] leading-6 text-[#819083]">
                        {tip.description}
                      </p>
                    </details>
                  ))}
                </div>
              </section>

              {/* Analytics shortcut */}
              <Link
                href="/planning/budget-analytics"
                className="budget-card block rounded-[24px] border border-[#DDE5D9] bg-[#E9EFE4] p-5"
              >
                <span className="text-[9px] font-bold uppercase tracking-[.15em] text-[#789078]">
                  NEXT DESTINATION
                </span>
                <div className="mt-3 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-[#294631]">
                      Analisis Anggaran
                    </h3>
                    <p className="mt-1 text-[10px] leading-5 text-[#718273]">
                      Pantau alokasi dan realisasi pengeluaran.
                    </p>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#183D2B] text-white transition group-hover:translate-x-1">
                    ↗
                  </span>
                </div>
              </Link>

              {/* Location shortcut */}
{/* Location shortcut */}
<Link
  href="/household/location"
  aria-label="Buka halaman Lokasi Rumah Tangga"
  className="budget-card group flex items-center gap-3 rounded-[24px] border border-[#E2E6DB] bg-white p-4 transition-all duration-300 hover:border-[#789B72] hover:bg-[#F5F8F2] hover:shadow-md"
>
  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F0EC] text-lg text-[#31583A] transition-transform duration-300 group-hover:scale-110">
    ⌖
  </span>

  <span className="min-w-0 flex-1">
    <span className="block text-xs font-bold text-[#31513A]">
      Konteks Wilayah
    </span>
    <span className="mt-1 block text-[10px] text-[#89938A]">
      Atur lokasi rumah tangga
    </span>
  </span>

  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E8F0EC] text-sm text-[#31583A] transition-all duration-300 group-hover:translate-x-1 group-hover:bg-[#183D2B] group-hover:text-white">
    →
  </span>
</Link>            </aside>
          </div>
        </section>

        {/* Bottom reminder */}
        <section className="budget-reveal mt-9 flex flex-col gap-4 rounded-[25px] border border-[#E0E6D9] bg-[#E9EFE4] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-lg text-[#52734F]">
              ✳
            </span>
            <div>
              <h3 className="text-xs font-bold text-[#31513A]">
                Rencanakan dengan realistis
              </h3>
              <p className="mt-1 max-w-xl text-[10px] leading-6 text-[#718273]">
                Sesuaikan anggaran dengan kondisi keuangan dan kebutuhan
                rumah tangga yang sebenarnya. Evaluasi kembali jika
                kondisi berubah.
              </p>
            </div>
          </div>
          <span className="shrink-0 text-[10px] font-semibold text-[#66816A]">
            Plan wisely · Live better
          </span>
        </section>

        <footer className="mt-7 flex flex-col gap-2 border-t border-[#DDE3D8] pt-5 text-[10px] text-[#99A197] sm:flex-row sm:items-center sm:justify-between">
          <p>RASIONAL 7.0 · Household Budget Management</p>
          <p>Setiap rupiah punya tujuan.</p>
        </footer>
      </div>
    </main>
  );
}
