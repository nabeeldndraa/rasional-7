import {
  ArrowRight,
  CircleDollarSign,
  Leaf,
  Scale,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/layout/container";
import { FeatureCard } from "@/components/landing/feature-card";
import { HeroExperience } from "@/components/landing/hero-experience";
import { SectionHeading } from "@/components/landing/section-heading";
import { SolutionFlow } from "@/components/landing/solution-flow";
import { Reveal } from "@/components/motion/reveal";
import { features } from "@/data/landing";

const problems = [
  {
    title: "Anggaran terbatas",
    description:
      "Keterbatasan anggaran membuat rumah tangga perlu menentukan pilihan pangan dengan lebih hati-hati.",
    icon: CircleDollarSign,
  },
  {
    title: "Harga dan kebutuhan gizi",
    description:
      "Memilih pangan yang sesuai kebutuhan gizi sering sulit ketika harga dan ketersediaan berbeda-beda.",
    icon: UtensilsCrossed,
  },
  {
    title: "Preferensi dan ketahanan",
    description:
      "Pilihan konsumsi perlu menyeimbangkan preferensi keluarga dengan ketahanan pangan.",
    icon: Scale,
  },
];

export function LandingPage() {
  return (
    <>
      <HeroExperience />

      <section id="masalah" className="scroll-mt-24 py-20 sm:py-24">
        <Reveal>
          <Container>
            <div className="grid gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:gap-20">
              <SectionHeading
                eyebrow="Permasalahan"
                title="Keputusan pangan rumah tangga tidak pernah berdiri sendiri."
                description="Anggaran, harga, kebutuhan gizi, preferensi, dan ketahanan pangan saling memengaruhi."
              />
              <div className="grid gap-5 sm:grid-cols-3">
                {problems.map((problem, index) => {
                  const Icon = problem.icon;
                  return (
                    <article
                      key={problem.title}
                      className={`rounded-3xl border p-6 ${
                        index === 1
                          ? "border-signal/35 bg-signal-soft"
                          : "border-line/80 bg-card"
                      }`}
                    >
                      <span
                        className={`grid size-11 place-items-center rounded-2xl ${
                          index === 1
                            ? "bg-signal text-ink"
                            : "bg-brand-soft text-brand"
                        }`}
                      >
                        <Icon aria-hidden="true" className="size-5" />
                      </span>
                      <h3 className="mt-5 text-lg font-semibold text-ink">
                        {problem.title}
                      </h3>
                      <p className="mt-3 text-sm leading-6 text-muted-foreground">
                        {problem.description}
                      </p>
                    </article>
                  );
                })}
              </div>
            </div>
          </Container>
        </Reveal>
      </section>

      <section id="solusi" className="scroll-mt-24 bg-sand py-20 sm:py-24">
        <Reveal>
          <Container>
            <div className="grid gap-10 lg:grid-cols-[0.76fr_1.24fr] lg:items-end lg:gap-16">
              <SectionHeading
                eyebrow="Solusi"
                title="Dari kondisi rumah tangga menuju pilihan yang lebih terarah."
                description="RASIONAL 7.0 menghubungkan informasi keluarga, anggaran, preferensi, dan kebutuhan pangan dalam satu proses rekomendasi."
              />
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  "Mempertimbangkan anggaran tersedia",
                  "Menyesuaikan jumlah anggota keluarga",
                  "Memperhitungkan preferensi pangan",
                  "Mengoptimalkan ketahanan pangan",
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-3 rounded-2xl border border-line/80 bg-card px-4 py-3 text-sm font-medium text-ink"
                  >
                    <span className="size-2 rounded-full bg-signal" />
                    {item}
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-12 rounded-[2rem] border border-line/80 bg-card p-5 shadow-[0_24px_70px_-52px_rgba(35,65,48,0.55)] sm:p-7">
              <SolutionFlow />
            </div>
          </Container>
        </Reveal>
      </section>

      <section id="fitur" className="scroll-mt-24 py-20 sm:py-24">
        <Reveal>
          <Container>
            <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
              <SectionHeading
                eyebrow="Fitur-fitur"
                title="Satu alur untuk kebutuhan pangan rumah tangga."
                description="Fitur-fitur berikut membentuk fondasi pengalaman RASIONAL 7.0."
              />
              <Link
                href="/login"
                className="group inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-brand hover:text-brand/80"
              >
                Lihat struktur aplikasi
                <ArrowRight
                  aria-hidden="true"
                  className="interactive-arrow size-4"
                />
              </Link>
            </div>
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-12">
              {features.map((feature, index) => (
                <FeatureCard key={feature.title} item={feature} index={index} />
              ))}
            </div>
          </Container>
        </Reveal>
      </section>

      <section
        id="inovasi"
        className="scroll-mt-24 overflow-hidden bg-ink py-20 text-brand-foreground sm:py-24"
      >
        <Reveal>
          <Container>
            <div className="grid items-center gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:gap-20">
              <div>
                <SectionHeading
                  eyebrow="Poin penting proyek"
                  title="Integrasi yang menjadi inti RASIONAL 7.0."
                  description="Konsep ketahanan pangan dan teori pilihan konsumen diintegrasikan untuk menghasilkan rekomendasi konsumsi yang mempertimbangkan keterbatasan anggaran, kebutuhan keluarga, dan preferensi rumah tangga."
                  className="[&_h2]:text-brand-foreground [&_p]:text-brand-foreground/68"
                />
                <div className="mt-8 flex items-center gap-3 rounded-2xl border border-brand-foreground/15 bg-brand-foreground/8 p-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-signal text-ink">
                    <Sparkles aria-hidden="true" className="size-4" />
                  </span>
                  <p className="text-sm leading-6 text-brand-foreground/75">
                    Inti inovasi: menghubungkan keputusan konsumsi dengan
                    keterjangkauan dan ketahanan pangan.
                  </p>
                </div>
              </div>

              <div className="relative aspect-[5/4] overflow-hidden rounded-[2rem] border border-brand-foreground/15">
                <Image
                  src="/assets/bg%202.jpeg"
                  alt="Rumah tangga mengatur kebutuhan pangan dan anggaran"
                  fill
                  sizes="(max-width: 1024px) 100vw, 52vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/88 via-ink/35 to-ink/10" />

                <div className="floating-soft absolute left-5 top-5 rounded-2xl border border-brand-foreground/20 bg-ink/80 px-4 py-3 backdrop-blur-md">
                  <p className="text-xs font-bold uppercase tracking-[0.15em] text-signal">
                    Konsep
                  </p>
                  <p className="mt-1 text-sm font-semibold">Ketahanan pangan</p>
                </div>

                <div className="floating-soft-delayed absolute right-5 top-16 rounded-2xl border border-brand-foreground/20 bg-brand/88 px-4 py-3 backdrop-blur-md">
                  <p className="text-xs font-bold uppercase tracking-[0.15em] text-signal">
                    Teori
                  </p>
                  <p className="mt-1 text-sm font-semibold">Pilihan konsumen</p>
                </div>

                <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-signal/35 bg-signal-soft p-5 text-ink shadow-xl">
                  <div className="flex items-center gap-3">
                    <span className="grid size-11 place-items-center rounded-xl bg-signal text-ink">
                      <Leaf aria-hidden="true" className="size-5" />
                    </span>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-ink/60">
                        Hasil integrasi
                      </p>
                      <p className="mt-1 font-semibold">
                        Rekomendasi konsumsi adaptif
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Container>
        </Reveal>
      </section>

      <section className="py-20 sm:py-24">
        <Reveal>
          <Container>
            <div className="relative overflow-hidden rounded-[2rem] bg-brand px-6 py-12 text-brand-foreground sm:px-10 sm:py-14 lg:px-14">
              <div className="soft-pulse absolute -right-20 -top-24 size-64 rounded-full border-[40px] border-signal/35" />
              <div className="absolute bottom-8 right-8 hidden size-24 rounded-full bg-signal/20 blur-2xl sm:block" />
              <div className="relative max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-foreground/65">
                  Mulai dari kebutuhan rumah tangga
                </p>
                <h2 className="mt-4 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
                  Lihat bagaimana RASIONAL 7.0 menyusun pilihan pangan.
                </h2>
                <p className="mt-5 max-w-xl leading-7 text-brand-foreground/75">
                  Buka struktur prototipe aplikasi untuk melanjutkan pengalaman
                  RASIONAL 7.0.
                </p>
                <Link
                  href="/login"
                  className="group mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-signal px-6 text-sm font-semibold text-ink shadow-[0_12px_30px_-16px_rgba(0,0,0,0.7)] transition-all hover:-translate-y-0.5 hover:bg-signal/90 active:translate-y-0"
                >
                  Mulai menggunakan aplikasi
                  <ArrowRight
                    aria-hidden="true"
                    className="interactive-arrow size-4"
                  />
                </Link>
              </div>
            </div>
          </Container>
        </Reveal>
      </section>
    </>
  );
}
