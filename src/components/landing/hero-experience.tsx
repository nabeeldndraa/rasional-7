"use client";

import {
  ArrowRight,
  CircleDollarSign,
  Leaf,
  Scale,
  Sparkles,
  UsersRound,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { PointerEvent } from "react";
import { Container } from "@/components/layout/container";

export function HeroExperience() {
  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    if (
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    event.currentTarget.style.setProperty("--pointer-x", `${x * 100}%`);
    event.currentTarget.style.setProperty("--pointer-y", `${y * 100}%`);
    event.currentTarget.style.setProperty("--hero-x", `${(x - 0.5) * 8}px`);
    event.currentTarget.style.setProperty("--hero-y", `${(y - 0.5) * 6}px`);
  }

  function handlePointerLeave(event: PointerEvent<HTMLElement>) {
    event.currentTarget.style.setProperty("--pointer-x", "50%");
    event.currentTarget.style.setProperty("--pointer-y", "50%");
    event.currentTarget.style.setProperty("--hero-x", "0px");
    event.currentTarget.style.setProperty("--hero-y", "0px");
  }

  return (
    <section
      className="hero-pointer-glow relative min-h-[calc(100vh-5rem)] overflow-hidden border-b border-line/60"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <Image
        src="/assets/bg%201.jpeg"
        alt="Keluarga menyiapkan bahan pangan di dapur"
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-ink/92 via-ink/72 to-ink/20" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent" />

      <Container className="relative z-10 flex min-h-[calc(100vh-5rem)] items-center py-20">
        <div className="max-w-3xl text-brand-foreground">
          <div className="inline-flex items-center gap-2 rounded-full border border-signal/45 bg-ink/45 px-3.5 py-2 text-xs font-semibold text-brand-foreground backdrop-blur-sm">
            <Sparkles aria-hidden="true" className="size-3.5 text-signal" />
            Sistem rekomendasi adaptif untuk rumah tangga
          </div>

          <h1 className="mt-7 text-balance text-5xl font-semibold leading-[1.02] tracking-[-0.045em] sm:text-6xl lg:text-[4.8rem]">
            <span className="block text-signal">RASIONAL 7.0</span>
            <span className="mt-3 block">Pangan tepat, anggaran terarah.</span>
          </h1>

          <p className="mt-7 max-w-2xl text-base leading-7 text-brand-foreground/82 sm:text-lg sm:leading-8">
            Membantu rumah tangga memilih pangan yang sesuai kebutuhan,
            preferensi, dan batas anggaran. Rekomendasi disusun dengan
            mempertimbangkan keseimbangan ketahanan pangan.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/login"
              className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-signal px-6 text-sm font-semibold text-ink shadow-[0_14px_36px_-16px_rgba(0,0,0,0.85)] transition-all hover:-translate-y-0.5 hover:bg-signal/90 active:translate-y-0"
            >
              Mulai menggunakan aplikasi
              <ArrowRight
                aria-hidden="true"
                className="interactive-arrow size-4"
              />
            </Link>
            <Link
              href="/#solusi"
              className="inline-flex h-12 items-center justify-center rounded-full border border-brand-foreground/35 bg-ink/25 px-6 text-sm font-semibold text-brand-foreground backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:border-signal/60 hover:bg-ink/45 active:translate-y-0"
            >
              Lihat cara kerjanya
            </Link>
          </div>
        </div>
      </Container>

      <div className="hero-parallax absolute bottom-6 right-5 hidden w-[22rem] rounded-3xl border border-brand-foreground/20 bg-ink/82 p-5 text-brand-foreground shadow-2xl backdrop-blur-md lg:block">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-signal">
          Alur rekomendasi
        </p>
        <div className="mt-4 grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-2">
          <div className="text-center">
            <span className="mx-auto grid size-9 place-items-center rounded-xl bg-brand-foreground/12">
              <UsersRound aria-hidden="true" className="size-4" />
            </span>
            <span className="mt-2 block text-xs">Kondisi</span>
          </div>
          <span className="h-px bg-signal/70" />
          <div className="text-center">
            <span className="mx-auto grid size-9 place-items-center rounded-xl bg-brand-foreground/12">
              <Scale aria-hidden="true" className="size-4" />
            </span>
            <span className="mt-2 block text-xs">Pilihan</span>
          </div>
          <span className="h-px bg-signal/70" />
          <div className="text-center">
            <span className="mx-auto grid size-9 place-items-center rounded-xl bg-signal text-ink">
              <Leaf aria-hidden="true" className="size-4" />
            </span>
            <span className="mt-2 block text-xs">Hasil</span>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-2 border-t border-brand-foreground/12 pt-4 text-xs text-brand-foreground/70">
          <CircleDollarSign aria-hidden="true" className="size-4 text-signal" />
          Anggaran, kebutuhan, dan preferensi dinilai bersama.
        </div>
      </div>
    </section>
  );
}
