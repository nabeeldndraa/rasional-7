import {
  CalendarDays,
  CircleDollarSign,
  MapPin,
  Sparkles,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import type { DashboardSummary } from "@/types/dashboard";

const iconMap: Record<DashboardSummary["icon"], LucideIcon> = {
  budget: CircleDollarSign,
  family: UsersRound,
  location: MapPin,
  period: CalendarDays,
  status: Sparkles,
};

export function DashboardSummaryCard({
  item,
}: {
  item: DashboardSummary;
}) {
  const Icon = iconMap[item.icon];

  return (
    <article className="group rounded-3xl border border-line/80 bg-card p-5 transition-all hover:-translate-y-1 hover:border-brand/35 hover:shadow-[0_18px_45px_-34px_rgba(31,84,58,0.75)]">
      <div className="flex items-start justify-between gap-4">
        <span className="grid size-11 place-items-center rounded-2xl bg-brand-soft text-brand transition-all group-hover:rotate-3 group-hover:scale-105 group-hover:bg-brand group-hover:text-brand-foreground">
          <Icon aria-hidden="true" className="size-5" />
        </span>
        <span className="rounded-full bg-signal-soft px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.14em] text-ink/65">
          {item.sourceLabel ?? "Simulasi"}
        </span>
      </div>
      <p className="mt-5 text-sm font-medium text-muted-foreground">
        {item.label}
      </p>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-ink">
        {item.value}
      </p>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">
        {item.helper}
      </p>
    </article>
  );
}
