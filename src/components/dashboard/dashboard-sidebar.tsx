"use client";

import {
  CalendarDays,
  FlaskConical,
  LayoutDashboard,
  MapPin,
  ShieldCheck,
  ShoppingBasket,
  ShoppingCart,
  UtensilsCrossed,
  WalletCards,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { DemoUser } from "@/features/auth/types";

type NavItem = {
  label: string;
  icon: LucideIcon;
  href?: string;
};

const navItems: NavItem[] = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
  {
    label: "Profil Rumah Tangga",
    icon: ShoppingBasket,
    href: "/dashboard/profil-rumah-tangga",
  },
  { label: "Lokasi", icon: MapPin, href: "/dashboard/lokasi" },
  { label: "Anggaran", icon: WalletCards, href: "/dashboard/anggaran" },
  {
    label: "Rekomendasi Pangan",
    icon: UtensilsCrossed,
    href: "/dashboard/rekomendasi",
  },
  {
    label: "Meal Planner",
    icon: CalendarDays,
    href: "/dashboard/meal-planner",
  },
  {
    label: "Shopping List",
    icon: ShoppingCart,
    href: "/dashboard/shopping-list",
  },
  { label: "Analisis Ketahanan", icon: ShieldCheck },
  {
    label: "Analisis Anggaran",
    icon: FlaskConical,
    href: "/dashboard/analisis-anggaran",
  },
  { label: "Simulasi Anggaran", icon: FlaskConical },
];

export function DashboardSidebar({
  user,
  onClose,
  onLogout,
  isLoggingOut,
}: {
  user: DemoUser;
  onClose?: () => void;
  onLogout: () => void;
  isLoggingOut: boolean;
}) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col bg-ink text-brand-foreground">
      <div className="flex h-20 items-center justify-between px-5">
        <Link
          href="/dashboard"
          className="flex items-center gap-3"
          onClick={onClose}
          aria-label="RASIONAL 7.0 Dashboard"
        >
          <span className="grid size-10 place-items-center rounded-xl bg-signal text-ink">
            <ShoppingBasket aria-hidden="true" className="size-5" />
          </span>
          <span>
            <span className="block text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-brand-foreground/55">
              Sistem rekomendasi
            </span>
            <span className="mt-1 block text-lg font-semibold">
              RASIONAL <span className="text-signal">7.0</span>
            </span>
          </span>
        </Link>
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            className="grid size-9 place-items-center rounded-xl border border-brand-foreground/15 text-brand-foreground/70 hover:bg-brand-foreground/10 hover:text-brand-foreground"
            aria-label="Tutup menu"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        ) : null}
      </div>

      <nav className="flex-1 px-3 py-5" aria-label="Navigasi dashboard">
        <p className="px-3 text-[0.65rem] font-bold uppercase tracking-[0.18em] text-brand-foreground/45">
          Menu utama
        </p>
        <div className="mt-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            if (item.href) {
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={onClose}
                  aria-current={pathname === item.href ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-colors ${
                    pathname === item.href
                      ? "bg-brand-foreground/12 text-brand-foreground"
                      : "text-brand-foreground/65 hover:bg-brand-foreground/8 hover:text-brand-foreground"
                  }`}
                >
                  <Icon aria-hidden="true" className="size-4 text-signal" />
                  {item.label}
                </Link>
              );
            }

            return (
              <button
                key={item.label}
                type="button"
                disabled
                title="Tersedia pada sprint berikutnya"
                className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-brand-foreground/45"
              >
                <Icon aria-hidden="true" className="size-4" />
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>

      <div className="border-t border-brand-foreground/10 p-4">
        <div className="rounded-2xl bg-brand-foreground/8 p-4">
          <p className="text-xs text-brand-foreground/55">Akun demo</p>
          <p className="mt-1 truncate text-sm font-semibold">{user.name}</p>
          <p className="mt-1 truncate text-xs text-brand-foreground/55">
            {user.email}
          </p>
          <button
            type="button"
            onClick={onLogout}
            disabled={isLoggingOut}
            className="mt-4 inline-flex h-9 w-full items-center justify-center rounded-xl border border-brand-foreground/15 text-xs font-semibold text-brand-foreground/80 transition-colors hover:bg-brand-foreground/10 hover:text-brand-foreground disabled:opacity-60"
          >
            {isLoggingOut ? "Keluar..." : "Logout"}
          </button>
        </div>
      </div>
    </div>
  );
}

