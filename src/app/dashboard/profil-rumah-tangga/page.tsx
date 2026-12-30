import type { Metadata } from "next";
import Link from "next/link";
import { HouseholdProfileForm } from "@/features/household/profile-form";

export const metadata: Metadata = {
  title: "Profil Rumah Tangga — RASIONAL 7.0",
  description:
    "Kenali karakteristik dan kebutuhan rumah tangga untuk menghasilkan perencanaan anggaran dan rekomendasi pangan yang lebih relevan.",
};

// Hanya mengubah tampilan form. State, validasi, dan simpan data tidak disentuh.
const formCss = `
.rs-body input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),
.rs-body select,
.rs-body textarea {
  background-color: #fff !important;
  border-color: #cfdac9 !important;
  transition: border-color .2s, box-shadow .2s;
}
.rs-body input:focus-visible,
.rs-body select:focus-visible,
.rs-body textarea:focus-visible {
  outline: none;
  border-color: #1f5138 !important;
  box-shadow: 0 0 0 3px rgba(31,81,56,.16);
}
.rs-body :is(div, section, fieldset)[class*="rounded"][class*="border"]:has(h2, h3) {
  background-color: #fff !important;
  border-color: #dce4d6 !important;
  border-top: 4px solid #1f5138 !important;
  box-shadow: 0 14px 32px -24px rgba(20,51,38,.45);
}
.rs-body h2, .rs-body h3 { color: #143326 !important; }
.rs-body :is(div, span)[class*="rounded"]:has(> svg:only-child) {
  background-color: #183d2b !important;
  color: #f5efe6 !important;
}
.rs-body :is(div, span)[class*="rounded"] > svg:only-child { color: #f5efe6 !important; }
.rs-body details > summary { cursor: pointer; color: #1f5138; }
.rs-body details > summary:hover { text-decoration: underline; text-underline-offset: 4px; }
.rs-body details[open] > summary { margin-bottom: .75rem; }
.rs-body button:not(:disabled) { transition: transform .15s, box-shadow .15s; }
.rs-body button:not(:disabled):hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 16px -10px rgba(20,51,38,.55);
}
.rs-body button:focus-visible,
.rs-body summary:focus-visible { outline: 3px solid #c5aa70; outline-offset: 2px; }
.rs-body :is(div, section, fieldset)[class*="rounded"][class*="border"]:has(h2) {
  background: radial-gradient(circle at 100% 0, rgba(245,239,230,.16) 0 70px, transparent 71px) top / 100% 100px no-repeat, linear-gradient(180deg, #1f5138 0, #1f5138 100px, #fff 100px) !important;
  border-top-width: 8px !important;
  border-top-color: #c5aa70 !important;
  position: relative;
}
.rs-body :is(div, section, fieldset)[class*="rounded"][class*="border"]:has(h2)::after {
  content: "🌿";
  position: absolute;
  top: 26px;
  right: 22px;
  font-size: 30px;
  pointer-events: none;
}
.rs-body [class*="rounded"]:has(h2) h2 { color: #fff !important; }
.rs-body [class*="rounded"]:has(h2) h2 ~ p { color: #dbe8d7 !important; }
.rs-body [class*="rounded"]:has(h2) :is(div, span)[class*="rounded"]:has(> svg:only-child),
.rs-body [class*="rounded"]:has(h2) :is(div, span)[class*="rounded"] > svg:only-child {
  color: #183d2b !important;
}
.rs-body [class*="rounded"]:has(h2) :is(div, span)[class*="rounded"]:has(> svg:only-child) {
  background-color: #f5efe6 !important;
}
.rs-body label { color: #1f5138; font-weight: 600; }
.rs-body button[class*="rounded-full"] { border-color: #9db899 !important; }
.rs-body details[class*="rounded"] {
  background-color: #f5efe6 !important;
  border-color: #c5aa70 !important;
}
@media (prefers-reduced-motion: reduce) {
  .rs-body * { transition: none !important; transform: none !important; }
}
`;

const FORM_PARTS = [
  ["Keluarga", "Nama dan anggota", "🏡"],
  ["Lokasi dan anggaran", "Wilayah serta dana pangan", "💰"],
  ["Konsumsi dan gizi", "Makanan yang biasa dipilih", "🥗"],
];

function FamilyIllustration() {
  const hair = "#49372D";
  return (
    <svg viewBox="0 0 440 340" className="h-full w-full" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Ilustrasi keluarga kecil yang bahagia">
      <ellipse cx="220" cy="310" rx="155" ry="15" fill="#143326" opacity=".1" />
      <circle cx="65" cy="100" r="28" fill="#D7E5D2" />
      <circle cx="380" cy="75" r="34" fill="#E8D9A9" opacity=".75" />
      <path d="M53 178L59 190L71 196L59 202L53 214L47 202L35 196L47 190Z" fill="#C5AA70" />
      <path d="M365 157L370 167L380 172L370 177L365 187L360 177L350 172L360 167Z" fill="#83A77C" />

      {/* Tanaman */}
      <path d="M45 283V246M388 283V248" stroke="#64876A" strokeWidth="5" strokeLinecap="round" />
      <path d="M45 262C15 255 20 233 45 247M388 265C360 258 363 239 388 252" fill="#91B58D" />
      <path d="M45 270C70 260 72 241 45 254M388 270C415 259 415 243 388 256" fill="#739B76" />
      <path d="M29 286H62L57 306H34ZM372 286H405L400 306H377Z" fill="#D7C7A4" />

      {/* Ayah */}
      <path d="M90 288C92 227 113 192 156 192C196 192 210 229 210 288H90Z" fill="#315D40" />
      <rect x="137" y="158" width="34" height="44" rx="15" fill="#DDAE87" />
      <path d="M114 117C114 81 136 62 163 62C194 62 208 85 206 120L197 150L121 151Z" fill="#3A332B" />
      <ellipse cx="161" cy="129" rx="42" ry="51" fill="#E9BC98" />
      <path d="M119 116C117 81 139 65 165 65C185 65 202 80 205 106C191 101 179 90 174 80C162 101 143 110 119 116Z" fill="#3A332B" />

      {/* Ibu */}
      <path d="M227 289C228 222 251 186 294 186C338 186 356 227 357 289H227Z" fill="#789A76" />
      <rect x="277" y="155" width="34" height="44" rx="15" fill="#E9BC98" />
      <path d="M250 127C247 80 267 56 294 56C330 56 348 82 346 127L341 195C337 218 313 218 307 195L302 164H266L259 193C250 211 231 205 232 183Z" fill={hair} />
      <ellipse cx="294" cy="125" rx="42" ry="51" fill="#EFC5A5" />
      <path d="M251 112C253 76 273 59 299 59C326 59 342 81 338 115C322 104 312 90 306 79C293 99 274 109 251 112Z" fill={hair} />

      {/* Anak */}
      <path d="M159 290C160 249 174 221 218 221C256 221 271 251 272 290H159Z" fill="#D5B66D" />
      <rect x="199" y="185" width="31" height="39" rx="13" fill="#E9BC98" />
      <path d="M180 171C180 142 196 124 217 124C244 124 258 143 257 173L249 200H185Z" fill={hair} />
      <ellipse cx="218" cy="172" rx="37" ry="43" fill="#EFC5A5" />
      <path d="M181 165C180 135 198 123 220 123C240 123 255 137 256 159C242 154 230 145 226 137C214 154 197 162 181 165Z" fill={hair} />
      <path d="M166 245C143 240 136 225 146 212M263 245C286 239 291 225 282 212" stroke="#E9BC98" strokeWidth="15" strokeLinecap="round" />

      {/* Wajah */}
      <g fill="#3D3930">
        <ellipse cx="145" cy="131" rx="3.5" ry="5" />
        <ellipse cx="177" cy="131" rx="3.5" ry="5" />
        <ellipse cx="279" cy="128" rx="3.5" ry="5" />
        <ellipse cx="310" cy="128" rx="3.5" ry="5" />
        <ellipse cx="205" cy="174" rx="3" ry="4" />
        <ellipse cx="231" cy="174" rx="3" ry="4" />
      </g>
      <path d="M151 150Q161 160 172 150M284 148Q295 158 306 148M208 191Q218 199 228 191" stroke="#995C4A" strokeWidth="2.5" strokeLinecap="round" />
      <g fill="#D98F83" opacity=".55">
        <ellipse cx="132" cy="143" rx="8" ry="4" />
        <ellipse cx="189" cy="143" rx="8" ry="4" />
        <ellipse cx="266" cy="140" rx="8" ry="4" />
        <ellipse cx="323" cy="140" rx="8" ry="4" />
        <ellipse cx="192" cy="184" rx="7" ry="4" />
        <ellipse cx="244" cy="184" rx="7" ry="4" />
      </g>

      {/* Hati dan hiasan */}
      <path d="M218 248C206 235 187 249 218 273C249 249 230 235 218 248Z" fill="#FCFAF6" />
      <path d="M218 252C210 244 200 252 218 266C236 252 226 244 218 252Z" fill="#D98F83" />
      <path d="M102 73L106 82L115 86L106 90L102 99L98 90L89 86L98 82Z" fill="#C4A96D" />
      <circle cx="340" cy="224" r="5" fill="#C4A96D" />
      <circle cx="88" cy="225" r="4" fill="#789A76" />
    </svg>
  );
}

function Mascot({ title, text }: { title: string; text: string }) {
  return (
    <div className="my-6 flex items-center gap-3 sm:gap-5">
      <svg viewBox="0 0 120 120" className="h-24 w-24 shrink-0 sm:h-28 sm:w-28" aria-hidden="true">
        <ellipse cx="60" cy="112" rx="38" ry="5" fill="#143326" opacity=".12" />
        <path d="M22 62C20 38 38 34 44 38C48 22 74 22 78 38C90 32 102 44 98 62Z" fill="#fff" stroke="#DCD3BD" strokeWidth="2" />
        <path d="M62 27C62 12 74 7 86 10C84 23 75 29 62 27Z" fill="#789A76" />
        <path d="M14 60H106C104 90 86 108 60 108C34 108 16 90 14 60Z" fill="#1F5138" />
        <path d="M18 70H102" stroke="#C5AA70" strokeWidth="5" />
        <circle cx="46" cy="83" r="4" fill="#fff" />
        <circle cx="74" cy="83" r="4" fill="#fff" />
        <path d="M50 93Q60 102 70 93" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
        <circle cx="35" cy="92" r="5" fill="#D98F83" />
        <circle cx="85" cy="92" r="5" fill="#D98F83" />
      </svg>
      <div className="rounded-3xl rounded-bl-md border-2 border-[#1F5138] bg-white px-5 py-4 shadow-md">
        <p className="text-sm font-bold text-[#1F5138]">{title}</p>
        <p className="mt-1 text-xs leading-6 text-[#5F7263]">{text}</p>
      </div>
    </div>
  );
}

export default function HouseholdProfilePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#F5EFE6] text-[#143326]">
      <style dangerouslySetInnerHTML={{ __html: formCss }} />

      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-[#6f7f73]">
            <Link href="/dashboard" className="hover:text-[#143326]">Dashboard</Link>
            <span>/</span>
            <Link href="/household" className="hover:text-[#143326]">Rumah Tangga</Link>
            <span>/</span>
            <span className="font-bold text-[#31583A]">Profil Rumah Tangga</span>
          </nav>
          <Link href="/household/budget" className="rounded-full border border-[#143326]/15 bg-white px-4 py-2.5 text-xs font-semibold text-[#31583A] hover:bg-[#E9EFE4]">
            Pengelolaan Anggaran
          </Link>
        </div>

        {/* Bagian pembuka */}
        <section className="mb-8 grid overflow-hidden rounded-[30px] bg-[#183D2B] shadow-[0_18px_45px_-28px_rgba(20,51,38,.6)] lg:grid-cols-[1.15fr_.85fr]">
          <div className="flex flex-col justify-center bg-[radial-gradient(rgba(245,239,230,.13)_1.5px,transparent_1.5px)] bg-[length:22px_22px] p-6 text-[#F5EFE6] sm:p-9 lg:p-12">
            <p className="mb-5 w-fit rounded-full border border-[#C5AA70]/60 bg-[#C5AA70]/15 px-4 py-1.5 text-xs font-semibold text-[#E8D9A9]">
              Profil Rumah Tangga
            </p>
            <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              Cerita tentang keluargamu
            </h1>
            <p className="mt-5 max-w-lg text-sm leading-7 text-[#CBDCC8]">
              Setiap rumah tangga punya kebutuhan yang berbeda. Lengkapi profil keluargamu agar perencanaan anggaran dan rekomendasi pangan lebih sesuai dengan kebiasaan sehari-hari.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#profile-form" className="rounded-xl bg-[#F5EFE6] px-5 py-3 text-xs font-bold text-[#183D2B] hover:bg-white">
                Lengkapi profil
              </a>
              <Link href="/household/location" className="rounded-xl border border-white/30 px-5 py-3 text-xs font-semibold hover:bg-white/10">
                Atur lokasi
              </Link>
            </div>
          </div>
          <div className="flex min-h-[280px] items-center justify-center bg-[#E9EFE4] p-5">
            <div className="h-[260px] w-full max-w-[390px] sm:h-[320px]">
              <FamilyIllustration />
            </div>
          </div>
        </section>

        {/* Form */}
        <section id="profile-form" className="scroll-mt-6">
          <h2 className="text-2xl font-bold tracking-tight">Profil rumah tangga</h2>
          <p className="mt-2 text-sm text-[#69796C]">Isi sesuai kondisi sebenarnya.</p>

          <ul className="my-5 grid gap-3 sm:grid-cols-3">
            {FORM_PARTS.map(([title, text, icon]) => (
              <li key={title} className="flex items-center gap-4 rounded-2xl border border-[#DCE4D6] border-b-4 border-b-[#1F5138] bg-white p-4 shadow-sm">
                <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E3EEDE] text-2xl">{icon}</span>
                <div>
                <p className="text-sm font-bold">{title}</p>
                <p className="mt-1 text-xs text-[#69796C]">{text}</p>
                </div>
              </li>
            ))}
          </ul>

          <Mascot title="Halo, aku Si Nasi!" text="Yuk isi profilnya pelan-pelan. Mulai dari nama dan jumlah anggota keluarga." />

          <div className="rs-body rounded-[30px] border border-[#D3DFCE] bg-[#DFEADA] bg-[radial-gradient(rgba(31,81,56,.12)_1.5px,transparent_1.5px)] bg-[length:20px_20px] p-3 sm:p-6">
            <HouseholdProfileForm />
          </div>
        </section>

        <Mascot title="Sudah selesai mengisi?" text="Cek sekali lagi anggaran dan lokasimu sebelum disimpan, ya." />

        <section className="rounded-[28px] bg-[#183D2B] p-6 text-[#F5EFE6] sm:p-8">
          <h2 className="text-lg font-bold">Tips sebelum menyimpan</h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-3">
            {[
              ["👨‍👩‍👧", "Hitung semua anggota", "Masukkan setiap orang yang makan bersama di rumah."],
              ["🧾", "Isi anggaran yang nyata", "Gunakan perkiraan belanja pangan yang biasa dikeluarkan."],
              ["📍", "Periksa lokasi", "Pastikan provinsi dan kabupaten atau kota sudah sesuai."],
            ].map(([icon, title, text]) => (
              <li key={title} className="rounded-2xl bg-[#F5EFE6] p-5 text-[#143326]">
                <span aria-hidden="true" className="text-3xl">{icon}</span>
                <p className="mt-3 text-sm font-bold">{title}</p>
                <p className="mt-1 text-xs leading-6 text-[#5F7263]">{text}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
