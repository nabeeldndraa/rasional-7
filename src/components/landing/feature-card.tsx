import {
  BadgeDollarSign,
  CalendarDays,
  FlaskConical,
  MapPin,
  ShieldCheck,
  ShoppingCart,
  UserRound,
  RefreshCcw,
  type LucideIcon,
} from "lucide-react";
import { cn } from "cn";
import { TiltCard } from "@/components/motion/tilt-card";
import type { FeatureItem } from "@/types/landing";

const iconMap: Record<FeatureItem["icon"], LucideIcon> = {
  profile: UserRound,
  location: MapPin,
  budget: BadgeDollarSign,
  adaptive: RefreshCcw,
  planner: CalendarDays,
  shopping: ShoppingCart,
  analysis: ShieldCheck,
  simulation: FlaskConical,
  consumer: UserRound,
  "food-security": ShieldCheck,
};

export function FeatureCard({
  item,
  index,
}: {
  item: FeatureItem;
  index: number;
}) {
  const Icon = iconMap[item.icon];
  const isBrand = index === 0 || index === 4;
  const isSignal = index === 3 || index === 7;
  const columnClass =
    index === 0 || index === 3 || index === 4 || index === 7
      ? "lg:col-span-7"
      : "lg:col-span-5";

  return (
    <TiltCard className={cn("h-full", columnClass)}>
      <article
        className={cn(
          "group relative h-full overflow-hidden rounded-3xl border p-6 transition-colors sm:p-7",
          isBrand &&
            "border-brand bg-brand text-brand-foreground shadow-[0_24px_55px_-36px_rgba(31,84,58,0.8)]",
          isSignal &&
            "border-signal/35 bg-signal-soft text-ink",
          !isBrand &&
            !isSignal &&
            "border-line/80 bg-card text-ink hover:border-brand/35",
        )}
      >
        <div
          className={cn(
            "absolute -right-14 -top-14 size-36 rounded-full",
            isBrand && "border-[28px] border-brand-foreground/10",
            isSignal && "border-[28px] border-signal/20",
            !isBrand && !isSignal && "border-[28px] border-brand-soft",
          )}
        />
        <span
          className={cn(
            "relative grid size-12 place-items-center rounded-2xl transition-all duration-300 group-hover:rotate-3 group-hover:scale-105",
            isBrand && "bg-brand-foreground/12 text-brand-foreground",
            isSignal && "bg-signal text-ink",
            !isBrand &&
              !isSignal &&
              "bg-brand-soft text-brand group-hover:bg-brand group-hover:text-brand-foreground",
          )}
        >
          <Icon aria-hidden="true" className="size-5" />
        </span>
        <h3
          className={cn(
            "relative mt-6 text-xl font-semibold tracking-tight",
            isBrand ? "text-brand-foreground" : "text-ink",
          )}
        >
          {item.title}
        </h3>
        <p
          className={cn(
            "relative mt-3 max-w-lg leading-7",
            isBrand ? "text-brand-foreground/72" : "text-muted-foreground",
          )}
        >
          {item.description}
        </p>
      </article>
    </TiltCard>
  );
}
