import { ArrowRight, UtensilsCrossed } from "lucide-react";
import type { RecommendationPreviewItem } from "@/types/dashboard";

export function RecommendationPreview({
  items,
}: {
  items: RecommendationPreviewItem[];
}) {
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <article
          key={item.name}
          className="group flex gap-4 rounded-2xl border border-line/80 bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-brand/35"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand transition-all group-hover:rotate-3 group-hover:scale-105 group-hover:bg-brand group-hover:text-brand-foreground">
            <UtensilsCrossed aria-hidden="true" className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold text-ink">{item.name}</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  {item.category}
                </p>
              </div>
              <span className="rounded-full bg-signal-soft px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.12em] text-ink/65">
                {item.label}
              </span>
            </div>
            <p className="mt-3 text-sm font-semibold text-brand">
              {item.price}
            </p>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              {item.description}
            </p>
          </div>
          <ArrowRight
            aria-hidden="true"
            className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-brand"
          />
        </article>
      ))}
    </div>
  );
}
