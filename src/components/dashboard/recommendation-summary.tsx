import {
  CircleDollarSign,
  Scale,
  ShoppingBasket,
  Sparkles,
} from "lucide-react";
import type { RecommendationResult } from "@/types/recommendation";

const currencyFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export function RecommendationSummary({
  result,
}: {
  result: RecommendationResult;
}) {
  const items = [
    {
      label: "Pangan direkomendasikan",
      value: `${result.recommendations.length} item`,
      icon: ShoppingBasket,
    },
    {
      label: "Estimasi biaya",
      value: currencyFormatter.format(result.totalEstimatedCost),
      icon: CircleDollarSign,
    },
    {
      label: "Sisa anggaran",
      value: currencyFormatter.format(result.remainingBudget),
      icon: Scale,
    },
    {
      label: "Kesesuaian anggaran",
      value: `${result.budgetFitPercentage.toFixed(0)}%`,
      icon: Sparkles,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <article
            key={item.label}
            className="rounded-3xl border border-line/80 bg-card p-5"
          >
            <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand">
              <Icon aria-hidden="true" className="size-4" />
            </span>
            <p className="mt-4 text-sm text-muted-foreground">{item.label}</p>
            <p className="mt-2 text-xl font-semibold tracking-tight text-ink">
              {item.value}
            </p>
          </article>
        );
      })}
    </div>
  );
}
