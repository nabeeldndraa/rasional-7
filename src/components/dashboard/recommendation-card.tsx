import { ChevronDown, ArrowRightLeft } from "lucide-react";
import { useState } from "react";
import type { RecommendationItem } from "@/types/recommendation";

const currencyFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

// [label, warna latar gambar, warna aksen, ikon cadangan]
const categories = {
  "makanan-pokok": ["Makanan pokok", "#FBE8BC", "#B7801F", "🍚"],
  "protein-hewani": ["Protein hewani", "#F9D9C8", "#B85C38", "🍗"],
  "protein-nabati": ["Protein nabati", "#E2EBC6", "#6E7F32", "🫘"],
  sayuran: ["Sayuran", "#CFE9D4", "#2F7A4A", "🥬"],
  "buah-buahan": ["Buah-buahan", "#F6D5DF", "#A94F6B", "🍎"],
  "bahan-tambahan": ["Bahan tambahan", "#D9E3F5", "#4A679B", "🧂"],
} as const;

const scoreLabels: Record<string, string> = {
  householdNeed: "Kebutuhan keluarga",
  budgetEfficiency: "Efisiensi anggaran",
  affordability: "Keterjangkauan",
  preference: "Preferensi",
  diversity: "Keberagaman",
};

const clamp = (value: number) => Math.min(Math.max(value, 0), 100);

export function RecommendationCard({
  recommendation,
  onReplace,
}: {
  recommendation: RecommendationItem;
  onReplace?: (itemId: string, replacementItemId: string) => void;
}) {
  const { item } = recommendation;
  const [imageError, setImageError] = useState(false);
  const [label, background, accent, emoji] = categories[item.category];

  return (
    <article className="self-start overflow-hidden rounded-[28px] border border-[#DCE4D6] bg-white shadow-[0_14px_35px_-26px_rgba(20,51,38,.55)] transition hover:-translate-y-1 hover:shadow-lg">
      <div className="relative flex h-44 items-center justify-center p-4" style={{ background }}>
        {item.image && !imageError ? (
          <img
            src={item.image}
            alt={item.name}
            className="size-full object-contain drop-shadow-lg"
            loading="lazy"
            onError={() => setImageError(true)}
          />
        ) : (
          <span aria-hidden="true" className="text-7xl">{emoji}</span>
        )}
        <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-xs font-bold shadow-sm" style={{ color: accent }}>
          {label}
        </span>
        <span className="absolute right-4 top-4 grid size-14 place-items-center rounded-full bg-[#143326] text-center text-white shadow-md">
          <span className="leading-none">
            <b className="block text-lg">{recommendation.finalScore.toFixed(0)}</b>
            <span className="text-[10px]">skor</span>
          </span>
        </span>
      </div>

      <div className="p-5">
        <h3 className="text-xl font-extrabold text-[#143326]">{item.name}</h3>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-xl bg-[#F3F7EF] px-3 py-2 text-sm font-semibold text-[#143326]">
            {recommendation.quantity} {item.unit}
          </span>
          <span className="text-2xl font-extrabold text-[#1F5138]">
            {currencyFormatter.format(recommendation.estimatedCost)}
          </span>
        </div>

        <details className="group/details mt-4">
          <summary className="flex cursor-pointer list-none items-center justify-center gap-2 rounded-xl bg-[#143326] py-3 text-sm font-bold text-white hover:bg-[#24543B]">
            Lihat detail
            <ChevronDown aria-hidden="true" className="size-4 transition-transform group-open/details:rotate-180" />
          </summary>

          <div className="mt-4 space-y-4 text-[#143326]">
            <p className="text-sm leading-6">{recommendation.reason}</p>

            <div className="rounded-2xl bg-[#E3EEDE] p-4">
              <p className="text-sm font-bold">✅ Kelebihan</p>
              <p className="mt-1 text-xs leading-5">{recommendation.benefit}</p>
            </div>
            <div className="rounded-2xl bg-[#FBF0D3] p-4">
              <p className="text-sm font-bold">ℹ️ Keterbatasan data</p>
              <p className="mt-1 text-xs leading-5">{recommendation.limitation}</p>
            </div>

            <div>
              <p className="text-sm font-bold">Komponen penilaian</p>
              {Object.entries(recommendation.scoreComponents).map(([key, value]) => (
                <div key={key} className="mt-2">
                  <div className="flex justify-between gap-2 text-xs">
                    <span>{scoreLabels[key] ?? key}</span>
                    <b>{value.toFixed(0)}</b>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#E8EDE3]">
                    <div className="h-full rounded-full" style={{ width: `${clamp(value)}%`, background: accent }} />
                  </div>
                </div>
              ))}
            </div>

            {recommendation.replacementAlternatives.length > 0 && (
              <div>
                <p className="flex items-center gap-2 text-sm font-bold">
                  <ArrowRightLeft aria-hidden="true" className="size-4" />
                  Ketuk untuk mengganti
                </p>
                {recommendation.replacementAlternatives.map((alternative) => (
                  <button
                    key={alternative.itemId}
                    type="button"
                    onClick={() => onReplace?.(item.id, alternative.itemId)}
                    className="mt-2 w-full rounded-2xl border-2 border-[#DCE4D6] p-3 text-left transition hover:border-[#1F5138] hover:bg-[#F3F7EF]"
                  >
                    <span className="flex flex-wrap justify-between gap-2 text-sm font-bold">
                      <span>{alternative.name}</span>
                      <span className="text-[#1F5138]">
                        {alternative.priceDifference === 0
                          ? "Harga sama"
                          : `${alternative.priceDifference > 0 ? "+" : ""}${currencyFormatter.format(alternative.priceDifference)}`}
                      </span>
                    </span>
                    <span className="mt-1 block text-xs text-[#66776A]">{alternative.reason}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </details>
      </div>
    </article>
  );
}