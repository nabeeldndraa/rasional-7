"use client";

import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  ShoppingCart,
  MapPin,
  Sparkles,
  UsersRound,
  UtensilsCrossed,
} from "lucide-react";
import Link from "next/link";
import type { DemoUser } from "@/features/auth/types";
import { BudgetChart } from "@/components/dashboard/budget-chart";
import { DashboardSummaryCard } from "@/components/dashboard/dashboard-summary-card";
import { RecommendationPreview } from "@/components/dashboard/recommendation-preview";
import {
  budgetAllocation,
  recommendationPreview,
} from "@/data/dashboard";
import { locationProvinces } from "@/data/locations";
import { useHouseholdStorage } from "@/hooks/use-household-storage";
import { getHouseholdCompleteness } from "@/lib/household-storage";
import type { DashboardSummary } from "@/types/dashboard";

const periodLabels = {
  harian: "Harian",
  mingguan: "Mingguan",
  bulanan: "Bulanan",
} as const;

const currencyFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export function DashboardOverview({ user }: { user: DemoUser }) {
  const { data, isReady, error } = useHouseholdStorage();
  const completeness = getHouseholdCompleteness(data);

  const province = locationProvinces.find(
    (item) => item.id === data.location?.province,
  );
  const city = province?.cities.find(
    (item) => item.id === data.location?.cityId,
  );
  const locationLabel = city
    ? `${city.label}, ${province?.label ?? ""}`
    : "Belum diisi";

  const summaryItems: DashboardSummary[] = [
    {
      label: "Nama kepala rumah tangga",
      value: data.profile?.headName ?? "Belum diisi",
      helper: data.profile
        ? "Data profil rumah tangga"
        : "Lengkapi profil untuk mulai",
      icon: "family",
      sourceLabel: data.profile ? "Data pengguna" : "Belum diisi",
    },
    {
      label: "Jumlah anggota keluarga",
      value: data.profile ? `${data.profile.members.length} orang` : "Belum diisi",
      helper: data.profile
        ? "Dihitung dari anggota yang disimpan"
        : "Tambahkan anggota keluarga",
      icon: "family",
      sourceLabel: data.profile ? "Data pengguna" : "Belum diisi",
    },
    {
      label: "Lokasi rumah tangga",
      value: locationLabel,
      helper: data.location
        ? "Provinsi dan kota yang dipilih"
        : "Pilih lokasi rumah tangga",
      icon: "location",
      sourceLabel: data.location ? "Data pengguna" : "Belum diisi",
    },
    {
      label: "Total anggaran",
      value: data.budget
        ? currencyFormatter.format(data.budget.totalBudget)
        : "Belum diisi",
      helper: data.budget
        ? "Total anggaran yang disimpan"
        : "Atur anggaran konsumsi",
      icon: "budget",
      sourceLabel: data.budget ? "Data pengguna" : "Belum diisi",
    },
    {
      label: "Periode anggaran",
      value: data.budget
        ? periodLabels[data.budget.period]
        : "Belum diisi",
      helper: data.budget
        ? "Periode pengelolaan anggaran"
        : "Pilih periode anggaran",
      icon: "period",
      sourceLabel: data.budget ? "Data pengguna" : "Belum diisi",
    },
    {
      label: "Status kelengkapan",
      value:
        completeness.status === "lengkap"
          ? "Lengkap"
          : completeness.status === "sebagian"
            ? "Sebagian"
            : "Belum diisi",
      helper: `${completeness.completedSections}/${completeness.totalSections} bagian terisi`,
      icon: "status",
      sourceLabel: "Status data",
    },
  ];

  if (!isReady) {
    return (
      <div className="grid min-h-[60vh] place-items-center text-sm text-muted-foreground">
        Memuat data rumah tangga...
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1100px]">
      <section className="relative overflow-hidden rounded-[2rem] bg-ink px-6 py-8 text-brand-foreground sm:px-8 sm:py-10">
        <div className="absolute -right-16 -top-20 size-64 rounded-full border-[38px] border-signal/20" />
        <div className="relative max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-signal">
            Dashboard rumah tangga
          </p>
          <h1 className="mt-4 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            Selamat datang, {user.name}.
          </h1>
          <p className="mt-4 max-w-xl leading-7 text-brand-foreground/70">
            Ringkasan di bawah menggunakan data yang tersimpan pada browser
            perangkat ini.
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

      {completeness.status !== "lengkap" ? (
        <section className="mt-5 flex flex-col gap-4 rounded-3xl border border-signal/35 bg-signal-soft p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-signal text-ink">
              <Sparkles aria-hidden="true" className="size-4" />
            </span>
            <div>
              <h2 className="font-semibold text-ink">
                {completeness.status === "belum-diisi"
                  ? "Profil rumah tangga belum dilengkapi"
                  : "Beberapa data rumah tangga belum lengkap"}
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Isi profil, lokasi, dan anggaran agar ringkasan dashboard
                menampilkan data rumah tangga Anda.
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/profil-rumah-tangga"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-brand-foreground transition-all hover:-translate-y-0.5 hover:bg-brand/90"
          >
            Lengkapi profil
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </section>
      ) : (
        <section className="mt-5 flex items-center gap-3 rounded-3xl border border-brand/25 bg-brand-soft p-5">
          <CheckCircle2 aria-hidden="true" className="size-5 text-brand" />
          <p className="text-sm font-medium text-ink">
            Profil, lokasi, dan anggaran rumah tangga telah lengkap.
          </p>
        </section>
      )}

      <section className="mt-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
            Ringkasan rumah tangga
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
            Kondisi saat ini
          </h2>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {summaryItems.map((item) => (
            <DashboardSummaryCard key={item.label} item={item} />
          ))}
        </div>
      </section>

      <section className="mt-8 grid gap-5 lg:grid-cols-[0.95fr_1.05fr]">
        <article className="rounded-3xl border border-line/80 bg-card p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
                Alokasi anggaran
              </p>
              <h2 className="mt-2 text-xl font-semibold text-ink">
                Distribusi simulasi
              </h2>
            </div>
            <span className="grid size-10 place-items-center rounded-xl bg-signal-soft text-ink">
              <CalendarDays aria-hidden="true" className="size-4" />
            </span>
          </div>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Grafik tetap menggunakan data simulasi sebagai contoh tampilan.
          </p>
          <div className="mt-4">
            <BudgetChart data={budgetAllocation} />
          </div>
        </article>

        <article className="rounded-3xl border border-line/80 bg-card p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
                Preview rekomendasi
              </p>
              <h2 className="mt-2 text-xl font-semibold text-ink">
                Pilihan pangan simulasi
              </h2>
            </div>
            <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand">
              <UtensilsCrossed aria-hidden="true" className="size-4" />
            </span>
          </div>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Contoh tampilan data sebelum mesin rekomendasi diimplementasikan.
          </p>
          <div className="mt-5">
            <RecommendationPreview items={recommendationPreview} />
          </div>
        </article>
      </section>

      <section className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            title: "Profil",
            href: "/dashboard/profil-rumah-tangga",
            icon: UsersRound,
          },
          { title: "Lokasi", href: "/dashboard/lokasi", icon: MapPin },
          {
            title: "Anggaran",
            href: "/dashboard/anggaran",
            icon: CircleDollarSign,
          },
          {
            title: "Rekomendasi",
            href: "/dashboard/rekomendasi",
            icon: UtensilsCrossed,
          },
          {
            title: "Meal Planner",
            href: "/dashboard/meal-planner",
            icon: CalendarDays,
          },
          {
            title: "Shopping List",
            href: "/dashboard/shopping-list",
            icon: ShoppingCart,
          },
          {
            title: "Analisis Anggaran",
            href: "/dashboard/analisis-anggaran",
            icon: CircleDollarSign,
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.title}
              href={item.href}
              className="group flex items-center justify-between rounded-2xl border border-line/80 bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-brand/35"
            >
              <span className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-xl bg-brand-soft text-brand">
                  <Icon aria-hidden="true" className="size-4" />
                </span>
                <span className="font-semibold text-ink">{item.title}</span>
              </span>
              <ArrowRight
                aria-hidden="true"
                className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-brand"
              />
            </Link>
          );
        })}
      </section>
    </div>
  );
}
