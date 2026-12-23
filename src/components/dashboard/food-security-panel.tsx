import { ShieldCheck } from "lucide-react";
import type { FoodSecurityIndicators } from "@/types/recommendation";

const labels = [
  ["availability", "Ketersediaan"],
  ["access", "Akses"],
  ["utilization", "Pemanfaatan"],
  ["stability", "Stabilitas"],
] as const;

export function FoodSecurityPanel({
  indicators,
}: {
  indicators: FoodSecurityIndicators;
}) {
  return (
    <section className="rounded-3xl border border-line/80 bg-card p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
            Indikator prototype
          </p>
          <h2 className="mt-2 text-xl font-semibold text-ink">
            Analisis ketahanan pangan
          </h2>
        </div>
        <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand">
          <ShieldCheck aria-hidden="true" className="size-4" />
        </span>
      </div>

      <div className="mt-6 space-y-4">
        {labels.map(([key, label]) => {
          const value = indicators[key];
          return (
            <div key={key}>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="font-medium text-ink">{label}</span>
                <span className="text-muted-foreground">
                  {value.toFixed(0)}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-sand">
                <div
                  className="h-full rounded-full bg-brand transition-all"
                  style={{ width: `${value}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 rounded-2xl bg-signal-soft p-4">
        <p className="text-sm font-semibold text-ink">
          Indikator keseluruhan: {indicators.overall.toFixed(0)}
        </p>
        <p className="mt-2 text-xs leading-5 text-muted-foreground">
          Indikator ini merupakan analisis awal untuk memahami kondisi
          konsumsi rumah tangga, bukan pengukuran resmi ketahanan pangan
          nasional.
        </p>
      </div>
    </section>
  );
}
