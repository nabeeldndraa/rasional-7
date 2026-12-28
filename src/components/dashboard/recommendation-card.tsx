
import {
  ChevronDown,
  Info,
  Leaf,
  Sparkles,
  ArrowRightLeft,
} from "lucide-react";
import { useState } from "react";
import type { RecommendationItem } from "@/types/recommendation";

const currencyFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const categoryCardStyles = {
  "makanan-pokok":
    "bg-[#FFF3DC] border-[#F1D9AA] hover:border-[#E5C47E]",
  "protein-hewani":
    "bg-[#FCEBE3] border-[#EBCFC0] hover:border-[#DDAF98]",
  "protein-nabati":
    "bg-[#EDF1DF] border-[#D5DFC0] hover:border-[#B9CA9C]",
  sayuran:
    "bg-[#E5F2E7] border-[#C9DEC9] hover:border-[#A8CBAA]",
  "buah-buahan":
    "bg-[#F9E9ED] border-[#EBD0D8] hover:border-[#DDB5C1]",
  "bahan-tambahan":
    "bg-[#EAF0F8] border-[#D2DDEC] hover:border-[#B7C9E1]",
} as const;

const categoryLabels = {
  "makanan-pokok": "Makanan pokok",
  "protein-hewani": "Protein hewani",
  "protein-nabati": "Protein nabati",
  sayuran: "Sayuran",
  "buah-buahan": "Buah-buahan",
  "bahan-tambahan": "Bahan tambahan",
} as const;

const categoryImageBackground = {
  "makanan-pokok": "bg-[#FFF1D6]",
  "protein-hewani": "bg-[#FCE8DE]",
  "protein-nabati": "bg-[#EAF1D9]",
  sayuran: "bg-[#DFF1E5]",
  "buah-buahan": "bg-[#F9E5E9]",
  "bahan-tambahan": "bg-[#E6EDF8]",
} as const;

const scoreLabels: Record<string, string> = {
  householdNeed: "Kebutuhan keluarga",
  budgetEfficiency: "Efisiensi anggaran",
  affordability: "Keterjangkauan",
  preference: "Preferensi",
  diversity: "Keberagaman",
};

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
  const [imageError, setImageError] = useState(false);

  return (
    <article
      className={`rounded-2xl border transition-all duration-200 hover:shadow-sm ${categoryCardStyles[item.category]}`} >
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex min-w-0 items-center gap-4">
          <div className={`grid size-20 shrink-0 place-items-center overflow-hidden rounded-xl p-2 sm:size-24 ${categoryImageBackground[item.category]}`} >
            {item.image && !imageError ? (
              <img
                src={item.image}
                alt={item.name}
                className="size-full object-contain"
                loading="lazy"
                onError={() => setImageError(true)}
              />
            ) : (
              <Leaf
                aria-hidden="true"
                className="size-7 text-brand"
              />
            )}
          </div>

          <div className="min-w-0">
            <span className="text-xs font-medium text-brand">
              {categoryLabels[item.category]}
            </span>

            <h3 className="mt-1 text-base font-semibold text-ink">
              {item.name}
            </h3>

            <p className="mt-1 text-sm text-muted-foreground">
              {recommendation.quantity} {item.unit}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 sm:justify-end">
          <div className="sm:text-right">
            <p className="text-base font-semibold text-ink">
              {currencyFormatter.format(recommendation.estimatedCost)}
            </p>
            <span className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Sparkles className="size-3.5 text-brand" />
              Skor {recommendation.finalScore.toFixed(0)}
            </span>
          </div>
        </div>
      </div>

      <div className="border-t border-line/70 px-4 py-3 sm:px-5">
        <details className="group/details">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium text-brand">
            <span>Lihat detail rekomendasi</span>
            <ChevronDown
              aria-hidden="true"
              className="size-4 transition-transform group-open/details:rotate-180"
            />
          </summary>

          <div className="mt-4 space-y-4">
            <p className="text-sm leading-6 text-muted-foreground">
              {recommendation.reason}
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-brand-soft p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-brand">
                  <Leaf aria-hidden="true" className="size-4" />
                  Kelebihan
                </div>
                <p className="mt-2 text-xs leading-5 text-muted-foreground">
                  {recommendation.benefit}
                </p>
              </div>

              <div className="rounded-xl bg-sand p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <Info aria-hidden="true" className="size-4" />
                  Keterbatasan data
                </div>
                <p className="mt-2 text-xs leading-5 text-muted-foreground">
                  {recommendation.limitation}
                </p>
              </div>
            </div>

            <div>
              <p className="mb-3 text-xs font-semibold text-ink">
                Komponen penilaian rekomendasi
              </p>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                {Object.entries(recommendation.scoreComponents).map(
                  ([key, value]) => (
                    <div
                      key={key}
                      className="rounded-xl border border-line/70 p-3"
                    >
                      <span className="block text-xs text-muted-foreground">
                        {scoreLabels[key] ?? key}
                      </span>
                      <span className="mt-1 block text-sm font-semibold text-ink">
                        {value.toFixed(0)}
                      </span>
                    </div>
                  ),
                )}
              </div>
            </div>

            {recommendation.replacementAlternatives.length > 0 && (
              <div className="rounded-xl border border-line/70 bg-background p-4">
                <div className="flex items-center gap-2">
                  <ArrowRightLeft className="size-4 text-brand" />
                  <p className="text-sm font-semibold text-ink">
                    Alternatif bahan pangan
                  </p>
                </div>

                <div className="mt-3 space-y-2">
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
                        className="flex w-full flex-col gap-2 rounded-xl border border-line/70 bg-card p-3 text-left transition-colors hover:border-brand/40 sm:flex-row sm:items-center sm:justify-between"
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
            )}
          </div>
        </details>
      </div>
    </article>
  );
}
