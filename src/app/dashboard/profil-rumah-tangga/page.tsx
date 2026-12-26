
import type { Metadata } from "next";
import Link from "next/link";
import { HouseholdProfileForm } from "@/features/household/profile-form";

export const metadata: Metadata = {
  title: "Profil Rumah Tangga — RASIONAL 7.0",
  description:
    "Kenali karakteristik dan kebutuhan rumah tangga untuk menghasilkan perencanaan anggaran dan rekomendasi pangan yang lebih relevan.",
};

function FamilyIllustration() {
  return (
    <svg
      viewBox="0 0 440 340"
      className="h-full w-full"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Ilustrasi keluarga kecil yang bahagia"
    >
      {/* Ground */}
      <ellipse cx="220" cy="310" rx="155" ry="15" fill="#143326" opacity=".1" />

      {/* Decorative elements */}
      <circle cx="65" cy="100" r="28" fill="#D7E5D2" />
      <circle cx="380" cy="75" r="34" fill="#E8D9A9" opacity=".75" />

      <path
        d="M53 178L59 190L71 196L59 202L53 214L47 202L35 196L47 190L53 178Z"
        fill="#C5AA70"
      />
      <path
        d="M365 157L370 167L380 172L370 177L365 187L360 177L350 172L360 167L365 157Z"
        fill="#83A77C"
      />

      {/* Plant left */}
      <path d="M45 283L45 246" stroke="#64876A" strokeWidth="5" strokeLinecap="round" />
      <path d="M45 262C15 255 20 233 45 247" fill="#91B58D" />
      <path d="M45 270C70 260 72 241 45 254" fill="#739B76" />
      <path d="M29 286H62L57 306H34L29 286Z" fill="#D7C7A4" />

      {/* Plant right */}
      <path d="M388 283L388 248" stroke="#64876A" strokeWidth="5" strokeLinecap="round" />
      <path d="M388 265C360 258 363 239 388 252" fill="#91B58D" />
      <path d="M388 270C415 259 415 243 388 256" fill="#739B76" />
      <path d="M372 286H405L400 306H377L372 286Z" fill="#D7C7A4" />

      {/* Father body */}
      <path
        d="M90 288C92 227 113 192 156 192C196 192 210 229 210 288H90Z"
        fill="#315D40"
      />

      {/* Father neck */}
      <rect x="137" y="158" width="34" height="44" rx="15" fill="#DDAE87" />

      {/* Father hair */}
      <path
        d="M114 117C114 81 136 62 163 62C194 62 208 85 206 120L197 150L121 151L114 117Z"
        fill="#3A332B"
      />

      {/* Father face */}
      <ellipse cx="161" cy="129" rx="42" ry="51" fill="#E9BC98" />
      <path
        d="M119 116C117 81 139 65 165 65C185 65 202 80 205 106C191 101 179 90 174 80C162 101 143 110 119 116Z"
        fill="#3A332B"
      />
      <ellipse cx="145" cy="131" rx="3.5" ry="5" fill="#3D3930" />
      <ellipse cx="177" cy="131" rx="3.5" ry="5" fill="#3D3930" />
      <path d="M151 150Q161 160 172 150" stroke="#995C4A" strokeWidth="2.5" strokeLinecap="round" />
      <ellipse cx="132" cy="143" rx="8" ry="4" fill="#D98F83" opacity=".55" />
      <ellipse cx="189" cy="143" rx="8" ry="4" fill="#D98F83" opacity=".55" />

      {/* Mother body */}
      <path
        d="M227 289C228 222 251 186 294 186C338 186 356 227 357 289H227Z"
        fill="#789A76"
      />

      {/* Mother neck */}
      <rect x="277" y="155" width="34" height="44" rx="15" fill="#E9BC98" />

      {/* Mother hair back */}
      <path
        d="M250 127C247 80 267 56 294 56C330 56 348 82 346 127L341 195C337 218 313 218 307 195L302 164H266L259 193C250 211 231 205 232 183L250 127Z"
        fill="#49372D"
      />

      {/* Mother face */}
      <ellipse cx="294" cy="125" rx="42" ry="51" fill="#EFC5A5" />
      <path
        d="M251 112C253 76 273 59 299 59C326 59 342 81 338 115C322 104 312 90 306 79C293 99 274 109 251 112Z"
        fill="#49372D"
      />
      <ellipse cx="279" cy="128" rx="3.5" ry="5" fill="#3D3930" />
      <ellipse cx="310" cy="128" rx="3.5" ry="5" fill="#3D3930" />
      <path d="M284 148Q295 158 306 148" stroke="#995C4A" strokeWidth="2.5" strokeLinecap="round" />
      <ellipse cx="266" cy="140" rx="8" ry="4" fill="#D98F83" opacity=".55" />
      <ellipse cx="323" cy="140" rx="8" ry="4" fill="#D98F83" opacity=".55" />

      {/* Child body */}
      <path
        d="M159 290C160 249 174 221 218 221C256 221 271 251 272 290H159Z"
        fill="#D5B66D"
      />

      {/* Child neck */}
      <rect x="199" y="185" width="31" height="39" rx="13" fill="#E9BC98" />

      {/* Child hair */}
      <path
        d="M180 171C180 142 196 124 217 124C244 124 258 143 257 173L249 200H185L180 171Z"
        fill="#49372D"
      />

      {/* Child face */}
      <ellipse cx="218" cy="172" rx="37" ry="43" fill="#EFC5A5" />
      <path
        d="M181 165C180 135 198 123 220 123C240 123 255 137 256 159C242 154 230 145 226 137C214 154 197 162 181 165Z"
        fill="#49372D"
      />
      <ellipse cx="205" cy="174" rx="3" ry="4" fill="#3D3930" />
      <ellipse cx="231" cy="174" rx="3" ry="4" fill="#3D3930" />
      <path d="M208 191Q218 199 228 191" stroke="#995C4A" strokeWidth="2.5" strokeLinecap="round" />
      <ellipse cx="192" cy="184" rx="7" ry="4" fill="#D98F83" opacity=".6" />
      <ellipse cx="244" cy="184" rx="7" ry="4" fill="#D98F83" opacity=".6" />

      {/* Child arms */}
      <path d="M166 245C143 240 136 225 146 212" stroke="#E9BC98" strokeWidth="15" strokeLinecap="round" />
      <path d="M263 245C286 239 291 225 282 212" stroke="#E9BC98" strokeWidth="15" strokeLinecap="round" />

      {/* Little heart */}
      <path
        d="M218 248C206 235 187 249 218 273C249 249 230 235 218 248Z"
        fill="#FCFAF6"
      />
      <path
        d="M218 252C210 244 200 252 218 266C236 252 226 244 218 252Z"
        fill="#D98F83"
      />

      {/* Sparkles */}
      <path d="M102 73L106 82L115 86L106 90L102 99L98 90L89 86L98 82L102 73Z" fill="#C4A96D" />
      <circle cx="340" cy="224" r="5" fill="#C4A96D" />
      <circle cx="88" cy="225" r="4" fill="#789A76" />
    </svg>
  );
}

const PROFILE_BENEFITS = [
  {
    number: "01",
    title: "Anggaran lebih relevan",
    description:
      "Informasi jumlah anggota dan kondisi keluarga membantu menyusun perencanaan anggaran yang lebih sesuai.",
    icon: "◫",
  },
  {
    number: "02",
    title: "Rekomendasi lebih tepat",
    description:
      "Preferensi konsumsi menjadi salah satu dasar untuk menyusun rekomendasi pangan rumah tangga.",
    icon: "✳",
  },
  {
    number: "03",
    title: "Kebutuhan lebih terarah",
    description:
      "Informasi profil membantu sistem memahami kebutuhan rumah tangga secara lebih menyeluruh.",
    icon: "◇",
  },
];

export default function HouseholdProfilePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#F5EFE6] text-[#143326]">
      <style>{`
        @keyframes familyReveal {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes familyFloat {
          0%, 100% { transform: translateY(0) rotate(-1deg); }
          50% { transform: translateY(-9px) rotate(1deg); }
        }

        @keyframes familySparkle {
          0%, 100% { opacity: .55; transform: scale(.9); }
          50% { opacity: 1; transform: scale(1.15); }
        }

        .profile-reveal {
          animation: familyReveal .65s cubic-bezier(.22,1,.36,1) both;
        }

        .profile-delay-1 { animation-delay: 100ms; }
        .profile-delay-2 { animation-delay: 180ms; }
        .family-mascot { animation: familyFloat 5s ease-in-out infinite; }
        .family-sparkle { animation: familySparkle 2.5s ease-in-out infinite; }

        .profile-hover {
          transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease;
        }

        .profile-hover:hover {
          transform: translateY(-3px);
          box-shadow: 0 15px 35px -24px rgba(20,51,38,.3);
          border-color: rgba(20,51,38,.24);
        }

        @media (prefers-reduced-motion: reduce) {
          .profile-reveal, .family-mascot, .family-sparkle {
            animation: none !important;
          }
          .profile-hover { transition: none !important; }
        }
      `}</style>

      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-10 lg:py-9">

        {/* Breadcrumb */}
        <div className="profile-reveal mb-7 flex flex-wrap items-center justify-between gap-4">
          <nav aria-label="Breadcrumb" className="text-xs text-[#829087]">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/dashboard" className="transition hover:text-[#143326]">
                  Dashboard
                </Link>
              </li>
              <li>/</li>
              <li>
                <Link href="/household" className="transition hover:text-[#143326]">
                  Rumah Tangga
                </Link>
              </li>
              <li>/</li>
              <li className="font-bold text-[#31583A]">
                Profil Rumah Tangga
              </li>
            </ol>
          </nav>

          <Link
            href="/household/budget"
            className="group inline-flex items-center gap-2 rounded-full border border-[#143326]/15 bg-[#FCFAF6] px-4 py-2.5 text-xs font-semibold text-[#31583A] transition hover:bg-white"
          >
            Pengelolaan Anggaran
            <span className="transition-transform group-hover:translate-x-1">↗</span>
          </Link>
        </div>

        {/* Main hero */}
        <section className="profile-reveal relative mb-9 grid overflow-hidden rounded-[30px] border border-[#DFE4D8] bg-[#FCFAF6] shadow-[0_15px_45px_rgba(20,51,38,.055)] lg:grid-cols-[1.15fr_.85fr]">

          <div className="relative z-10 flex flex-col justify-center p-6 sm:p-9 lg:p-12">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#789B72]" />
              <span className="text-[10px] font-bold uppercase tracking-[.2em] text-[#718A70]">
                RASIONAL 7.0 · HOUSEHOLD PROFILE
              </span>
            </div>

            <p className="mt-8 text-xs font-bold uppercase tracking-[.18em] text-[#79947B]">
              GET TO KNOW YOUR HOUSEHOLD
            </p>

            <h1 className="mt-3 max-w-xl text-3xl font-bold leading-tight tracking-tight text-[#143326] sm:text-4xl lg:text-[48px]">
              Cerita Tentang
              <br />
              <span className="text-[#789A76]">Keluargamu.</span>
            </h1>

            <p className="mt-5 max-w-lg text-sm leading-7 text-[#69796C]">
              Setiap rumah tangga punya kebutuhan yang berbeda.
              Lengkapi profil keluargamu agar perencanaan anggaran
              dan rekomendasi pangan lebih sesuai dengan kondisi
              serta kebiasaan konsumsi sehari-hari.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#profile-form"
                className="inline-flex items-center gap-3 rounded-xl bg-[#183D2B] px-5 py-3 text-xs font-semibold text-white shadow-sm transition hover:bg-[#24543B]"
              >
                Lengkapi profil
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

            <div className="mt-10 flex flex-wrap items-center gap-5 border-t border-[#E9EAE2] pt-5">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-widest text-[#94A092]">
                  YOUR DATA
                </p>
                <p className="mt-1 text-xs font-bold text-[#31583A]">
                  Profil Keluarga
                </p>
              </div>
              <div className="h-8 w-px bg-[#E9EAE2]" />
              <div>
                <p className="text-[9px] font-bold uppercase tracking-widest text-[#94A092]">
                  YOUR BENEFIT
                </p>
                <p className="mt-1 text-xs font-bold text-[#31583A]">
                  Perencanaan Adaptif
                </p>
              </div>
            </div>
          </div>

          {/* Family illustration */}
          <div className="relative flex min-h-[300px] items-center justify-center overflow-hidden bg-[#E9EFE4] p-5 sm:min-h-[380px] lg:min-h-[470px]">

            <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full border border-[#31583A]/10" />
            <div className="absolute -left-20 bottom-0 h-64 w-64 rounded-full border border-[#31583A]/10" />

            <div className="family-sparkle absolute left-[18%] top-[18%] text-2xl text-[#C4A96D]">
              ✦
            </div>

            <div className="family-sparkle absolute right-[17%] top-[28%] text-xl text-[#789A76]">
              ✳
            </div>

            <div className="family-mascot relative z-10 h-[260px] w-full max-w-[390px] sm:h-[330px]">
              <FamilyIllustration />
            </div>

            {/* Speech bubble */}
            <div className="absolute bottom-5 right-5 z-20 rounded-2xl border border-[#D9E2D5] bg-[#FCFAF6] px-4 py-3 shadow-md sm:bottom-8 sm:right-8">
              <p className="text-[10px] font-bold text-[#31583A]">
                Hai, keluarga hebat! 👨‍👩‍👧
              </p>
              <p className="mt-1 text-[9px] text-[#829087]">
                Ceritakan kebutuhan rumah tanggamu.
              </p>
            </div>
          </div>
        </section>

        {/* Form and information */}
        <section id="profile-form" className="scroll-mt-6">

          <div className="profile-reveal mb-6">
            <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#82977D]">
              HOUSEHOLD INFORMATION
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#143326]">
              Kenali Profil Rumah Tangga
            </h2>
            <p className="mt-2 max-w-2xl text-xs leading-6 text-[#829087]">
              Isi informasi sesuai kondisi sebenarnya. Data ini
              menjadi salah satu dasar sistem dalam memahami
              karakteristik rumah tanggamu.
            </p>
          </div>

          <div className="grid items-start gap-6 lg:grid-cols-[1fr_300px]">

            {/* Main form */}
            <section className="profile-reveal profile-delay-1 min-w-0 overflow-hidden rounded-[26px] border border-[#E2E6DB] bg-[#FCFAF6] shadow-[0_8px_35px_rgba(20,51,38,.045)]">

              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E9EAE2] px-5 py-5 sm:px-8">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F0EC] text-lg text-[#31583A]">
                    ♧
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-[#143326]">
                      Informasi Rumah Tangga
                    </h3>
                    <p className="mt-1 text-[10px] text-[#8A958B]">
                      Lengkapi data dan preferensi keluarga
                    </p>
                  </div>
                </div>

                <span className="rounded-lg bg-[#F0F1E8] px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider text-[#68816A]">
                  Profile setup
                </span>
              </div>

              <div className="p-5 sm:p-8">
                <HouseholdProfileForm />
              </div>
            </section>

            {/* Sidebar */}
            <aside className="profile-reveal profile-delay-2 space-y-5">

              {/* Family companion */}
              <section className="relative overflow-hidden rounded-[25px] bg-[#183D2B] p-5 text-white">
                <div className="absolute -right-12 -top-12 h-36 w-36 rounded-full border border-white/10" />

                <div className="relative">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-bold uppercase tracking-[.18em] text-[#B9D1B0]">
                      FAMILY NOTES
                    </span>
                    <span className="text-lg">🏡</span>
                  </div>

                  <h3 className="mt-5 text-base font-bold">
                    Mengapa profil ini penting?
                  </h3>

                  <p className="mt-2 text-[11px] leading-6 text-[#D5E2D5]">
                    Semakin sesuai informasi yang diberikan,
                    semakin baik sistem memahami konteks
                    kebutuhan rumah tanggamu.
                  </p>

                  <div className="mt-5 rounded-2xl border border-white/10 bg-white/[.07] p-3.5">
                    <p className="text-[10px] font-semibold text-[#E8D9A9]">
                      ✦ Ingat!
                    </p>
                    <p className="mt-1 text-[10px] leading-5 text-[#D5E2D5]">
                      Gunakan data yang aktual agar hasil
                      perencanaan lebih relevan.
                    </p>
                  </div>
                </div>
              </section>

              {/* Benefits */}
              <section className="rounded-[25px] border border-[#E2E6DB] bg-white p-5 shadow-[0_5px_25px_rgba(20,51,38,.035)]">
                <p className="text-[9px] font-bold uppercase tracking-[.18em] text-[#82977D]">
                  WHY IT MATTERS
                </p>

                <h3 className="mt-2 text-sm font-bold text-[#143326]">
                  Manfaat Profil Keluarga
                </h3>

                <div className="mt-4 space-y-4">
                  {PROFILE_BENEFITS.map((benefit) => (
                    <div key={benefit.number} className="flex gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EEF3EA] text-sm text-[#456B4A]">
                        {benefit.icon}
                      </span>

                      <div>
                        <p className="text-[9px] font-bold text-[#91A08F]">
                          {benefit.number}
                        </p>
                        <h4 className="mt-0.5 text-xs font-semibold text-[#31513A]">
                          {benefit.title}
                        </h4>
                        <p className="mt-1 text-[10px] leading-5 text-[#89938A]">
                          {benefit.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Location shortcut */}
              <Link
                href="/household/location"
                className="profile-hover group flex items-center gap-3 rounded-[24px] border border-[#DDE5D9] bg-[#E9EFE4] p-4"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-lg text-[#31583A]">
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

                <span className="text-sm text-[#789477] transition-transform group-hover:translate-x-1">
                  →
                </span>
              </Link>

              {/* Budget shortcut */}
              <Link
                href="/household/budget"
                className="profile-hover group flex items-center gap-3 rounded-[24px] border border-[#E2E6DB] bg-white p-4"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F0EC] text-lg text-[#31583A]">
                  ◫
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-bold text-[#31513A]">
                    Pengelolaan Anggaran
                  </span>
                  <span className="mt-1 block text-[10px] text-[#89938A]">
                    Atur pagu dan prioritas pangan
                  </span>
                </span>

                <span className="text-sm text-[#789477] transition-transform group-hover:translate-x-1">
                  →
                </span>
              </Link>
            </aside>
          </div>
        </section>

        {/* Bottom reminder */}
        <section className="profile-reveal mt-9 flex flex-col gap-4 rounded-[25px] border border-[#E0E6D9] bg-[#E9EFE4] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-lg text-[#52734F]">
              ♡
            </span>

            <div>
              <h3 className="text-xs font-bold text-[#31513A]">
                Setiap keluarga punya cerita yang berbeda
              </h3>
              <p className="mt-1 max-w-xl text-[10px] leading-6 text-[#718273]">
                Profil rumah tangga membantu RASIONAL memahami
                kebutuhan keluarga sebagai dasar perencanaan
                anggaran dan rekomendasi pangan.
              </p>
            </div>
          </div>

          <span className="shrink-0 text-[10px] font-semibold text-[#66816A]">
            Built around your household ♡
          </span>
        </section>

        <footer className="mt-7 flex flex-col gap-2 border-t border-[#DDE3D8] pt-5 text-[10px] text-[#99A197] sm:flex-row sm:items-center sm:justify-between">
          <p>RASIONAL 7.0 · Household Profile</p>
          <p>Understanding your household, one step at a time.</p>
        </footer>
      </div>
    </main>
  );
}
