"use client";

import {
  CircleDollarSign,
  Scale,
  ShoppingCart,
  Sparkles,
} from "lucide-react";
import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { useHouseholdStorage } from "@/hooks/use-household-storage";
import { usePlanningStorage } from "@/hooks/use-planning-storage";
import { calculateBudgetAnalytics } from "@/lib/budget-analytics";

const currencyFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const chartColors = [
  "#2f6b4f",
  "#e3a72f",
  "#78a96b",
  "#96c88a",
  "#d8c4a1",
  "#c58f49",
];

const periodLabels = {
  harian: "Harian",
  mingguan: "Mingguan",
  bulanan: "Bulanan",
} as const;

export function BudgetAnalyticsExperience() {
  const household = useHouseholdStorage();
  const planning = usePlanningStorage();

  if (!household.isReady || !planning.isReady) {
    return (
      <div className="grid min-h-[60vh] place-items-center text-sm text-muted-foreground">
        Memuat analisis anggaran...
      </div>
    );
  }

  const analytics = calculateBudgetAnalytics(
    household.data.budget,
    planning.data.mealPlan,
    planning.data.shoppingList,
  );

  return (
    <div className="mx-auto w-full max-w-[1100px]">
      <section className="relative overflow-hidden rounded-[2rem] bg-ink px-6 py-8 text-brand-foreground sm:px-8 sm:py-10">
        <div className="absolute -right-16 -top-20 size-64 rounded-full border-[38px] border-signal/20" />
        <div className="relative max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-signal">
            Analisis penggunaan anggaran
          </p>
          <h1 className="mt-4 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            Analisis Anggaran Konsumsi
          </h1>
          <p className="mt-4 max-w-2xl leading-7 text-brand-foreground/70">
            Ringkasan aktual dari anggaran rumah tangga, Meal Planner, dan
            Shopping List yang tersimpan.
          </p>
        </div>
      </section>

      {!household.data.budget ? (
        <section className="mt-5 rounded-3xl border border-signal/35 bg-signal-soft p-5 sm:p-6">
          <h2 className="text-xl font-semibold text-ink">
            Anggaran belum diisi
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Atur anggaran rumah tangga terlebih dahulu agar analisis dapat
            dihitung.
          </p>
        </section>
      ) : null}

      <section className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total anggaran",
            value: currencyFormatter.format(analytics.totalBudget),
            icon: CircleDollarSign,
          },
          {
            label: "Periode",
            value: periodLabels[analytics.period],
            icon: Sparkles,
          },
          {
            label: "Estimasi Meal Planner",
            value: currencyFormatter.format(analytics.plannerCost),
            icon: Scale,
          },
          {
            label: "Estimasi Shopping List",
            value: currencyFormatter.format(analytics.shoppingCost),
            icon: ShoppingCart,
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <article
              key={item.label}
              className="rounded-3xl border border-line/80 bg-card p-5"
            >
              <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand">
                <Icon aria-hidden="true" className="size-4" />
              </span>
              <p className="mt-4 text-sm text-muted-foreground">
                {item.label}
              </p>
              <p className="mt-2 text-xl font-semibold text-ink">
                {item.value}
              </p>
            </article>
          );
        })}
      </section>

      <section className="mt-5 grid gap-5 lg:grid-cols-[0.95fr_1.05fr]">
        <article className="rounded-3xl border border-line/80 bg-card p-5 sm:p-6">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
            Perbandingan anggaran
          </p>
          <h2 className="mt-2 text-xl font-semibold text-ink">
            Anggaran dan estimasi
          </h2>
          <div className="mt-6 space-y-4">
            {[
              ["Anggaran tersedia", analytics.totalBudget],
              ["Rencana konsumsi", analytics.plannerCost],
              ["Kebutuhan belanja", analytics.shoppingCost],
            ].map(([label, value]) => (
              <div key={label}>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="font-medium text-ink">{label}</span>
                  <span className="text-muted-foreground">
                    {currencyFormatter.format(Number(value))}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-sand">
                  <div
                    className="h-full rounded-full bg-brand"
                    style={{
                      width: `${analytics.totalBudget > 0 ? Math.min(100, (Number(value) / analytics.totalBudget) * 100) : 0}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div
            className={`mt-6 rounded-2xl p-4 ${
              analytics.overBudget
                ? "bg-destructive/10 text-destructive"
                : "bg-brand-soft text-brand"
            }`}
          >
            <p className="text-sm font-semibold">
              {analytics.overBudget
                ? "Estimasi melebihi anggaran"
                : "Estimasi masih dalam anggaran"}
            </p>
            <p className="mt-2 text-xs leading-5">
              Sisa anggaran:{" "}
              {currencyFormatter.format(analytics.remainingBudget)} ·{" "}
              {analytics.usedPercentage.toFixed(0)}% terpakai.
            </p>
          </div>
        </article>

        <article className="rounded-3xl border border-line/80 bg-card p-5 sm:p-6">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
            Distribusi kategori
          </p>
          <h2 className="mt-2 text-xl font-semibold text-ink">
            Biaya Meal Planner
          </h2>
          <div className="mt-4 h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics.categoryBreakdown}
                  dataKey="cost"
                  nameKey="label"
                  cx="50%"
                  cy="45%"
                  innerRadius={55}
                  outerRadius={92}
                  paddingAngle={3}
                  stroke="none"
                >
                  {analytics.categoryBreakdown.map((item, index) => (
                    <Cell
                      key={item.category}
                      fill={chartColors[index]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend
                  verticalAlign="bottom"
                  iconType="circle"
                  wrapperStyle={{ fontSize: "12px" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </article>
      </section>

      <section className="mt-5 rounded-3xl border border-signal/35 bg-signal-soft p-5 sm:p-6">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-ink/65">
          Insight aktual
        </p>
        <h2 className="mt-2 text-xl font-semibold text-ink">
          Ringkasan hasil perhitungan
        </h2>
        {analytics.insights.length > 0 ? (
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
            {analytics.insights.map((insight) => (
              <li key={insight}>{insight}</li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-muted-foreground">
            Belum ada data rencana konsumsi untuk menghasilkan insight.
          </p>
        )}
      </section>
    </div>
  );
}
