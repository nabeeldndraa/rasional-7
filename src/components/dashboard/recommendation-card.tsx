import { Info, Leaf, Sparkles } from "lucide-react";
import type { RecommendationItem } from "@/types/recommendation";

const currencyFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const categoryLabels = {
  "makanan-pokok": "Makanan pokok",
  "protein-hewani": "Protein hewani",
  "protein-nabati": "Protein nabati",
  sayuran: "Sayuran",
  "buah-buahan": "Buah-buahan",
  "bahan-tambahan": "Bahan tambahan",
} as const;

export function RecommendationCard({
  recommendation,
  onReplace,
}: {
  recommendation: RecommendationItem;
  onReplace?: (
    itemId: string,
    replacementItemId: string,
  ) => void;
}) {
  const { item } = recommendation;
  return (
    <article className="group rounded-3xl border border-line/80 bg-card p-5 transition-all hover:-translate-y-1 hover:border-brand/35 hover:shadow-[0_18px_45px_-34px_rgba(31,84,58,0.75)] sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">
            {categoryLabels[item.category]}
          </p>
          <h3 className="mt-2 text-xl font-semibold text-ink">{item.name}</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            {recommendation.quantity} {item.unit} ·{" "}
            {currencyFormatter.format(recommendation.estimatedCost)}
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full bg-signal-soft px-3 py-1.5 text-sm font-semibold text-ink">
          <Sparkles aria-hidden="true" className="size-3.5" />
          Skor {recommendation.finalScore.toFixed(0)}
        </span>
      </div>

      <p className="mt-5 text-sm leading-6 text-muted-foreground">
        {recommendation.reason}
      </p>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl bg-brand-soft p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-brand">
            <Leaf aria-hidden="true" className="size-4" />
            Kelebihan
          </div>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            {recommendation.benefit}
          </p>
        </div>
        <div className="rounded-2xl bg-sand p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink">
            <Info aria-hidden="true" className="size-4" />
            Keterbatasan data
          </div>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            {recommendation.limitation}
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2 text-xs text-muted-foreground sm:grid-cols-5">
        {Object.entries(recommendation.scoreComponents).map(
          ([key, value]) => (
            <div key={key} className="rounded-xl border border-line/70 p-2">
              <span className="block capitalize">
                {key === "householdNeed"
                  ? "Kebutuhan"
                  : key === "budgetEfficiency"
                    ? "Efisiensi"
                    : key === "affordability"
                      ? "Terjangkau"
                      : key === "preference"
                        ? "Preferensi"
                        : "Keberagaman"}
              </span>
              <span className="mt-1 block font-semibold text-ink">
                {value.toFixed(0)}
              </span>
            </div>
          ),
        )}
      </div>

      {recommendation.replacementAlternatives.length > 0 ? (
        <div className="mt-5 rounded-2xl border border-line/70 bg-background p-4">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">
            Alternatif bahan
          </p>
          <div className="mt-3 grid gap-2">
            {recommendation.replacementAlternatives.map(
              (alternative) => (
                <button
                  key={alternative.itemId}
                  type="button"
                  onClick={() =>
                    onReplace?.(
                      recommendation.item.id,
                      alternative.itemId,
                    )
                  }
                  className="flex flex-col gap-1 rounded-xl border border-line/70 bg-card p-3 text-left transition-all hover:-translate-y-0.5 hover:border-brand/35 sm:flex-row sm:items-center sm:justify-between"
                >
                  <span>
                    <span className="block text-sm font-semibold text-ink">
                      {alternative.name}
                    </span>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      {alternative.reason}
                    </span>
                  </span>
                  <span className="shrink-0 text-xs font-semibold text-brand">
                    {alternative.priceDifference === 0
                      ? "Harga sama"
                      : `${alternative.priceDifference > 0 ? "+" : ""}${currencyFormatter.format(alternative.priceDifference)}`}
                  </span>
                </button>
              ),
            )}
          </div>
        </div>
      ) : null}
    </article>
  );
}
