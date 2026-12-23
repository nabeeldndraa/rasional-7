"use client";

import {
  Menu,
  ShoppingBasket,
  UserRound,
} from "lucide-react";
import type { ReactNode } from "react";
import { useState, useTransition } from "react";
import { logoutDemo } from "@/features/auth/actions";
import type { DemoUser } from "@/features/auth/types";
import { DashboardSidebar } from "./dashboard-sidebar";

export function DashboardShell({
  user,
  dateLabel,
  children,
}: {
  user: DemoUser;
  dateLabel: string;
  children: ReactNode;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleLogout() {
    startTransition(() => {
      void logoutDemo();
    });
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <aside className="fixed inset-y-0 left-0 hidden w-72 lg:block">
        <DashboardSidebar
          user={user}
          onLogout={handleLogout}
          isLoggingOut={isPending}
        />
      </aside>

      {menuOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-ink/55 backdrop-blur-sm"
            onClick={() => setMenuOpen(false)}
            aria-label="Tutup menu"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Menu dashboard"
            className="absolute inset-y-0 left-0 w-[min(19rem,88vw)] shadow-2xl"
          >
            <DashboardSidebar
              user={user}
              onClose={() => setMenuOpen(false)}
              onLogout={handleLogout}
              isLoggingOut={isPending}
            />
          </aside>
        </div>
      ) : null}

      <div className="lg:pl-72">
        <header className="sticky top-0 z-40 border-b border-line/70 bg-background/90 backdrop-blur-xl">
          <div className="flex h-20 items-center justify-between gap-4 px-5 sm:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                className="grid size-10 place-items-center rounded-xl border border-line bg-card text-ink lg:hidden"
                aria-label="Buka menu dashboard"
                aria-expanded={menuOpen}
              >
                <Menu aria-hidden="true" className="size-5" />
              </button>
              <div className="hidden items-center gap-2 sm:flex">
                <span className="grid size-9 place-items-center rounded-xl bg-brand text-brand-foreground">
                  <ShoppingBasket aria-hidden="true" className="size-4" />
                </span>
                <span className="text-sm font-semibold text-ink">
                  Dashboard RASIONAL 7.0
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden text-right md:block">
                <p className="text-xs text-muted-foreground">{dateLabel}</p>
                <p className="mt-1 text-sm font-semibold text-ink">
                  {user.name}
                </p>
              </div>
              <span className="grid size-10 place-items-center rounded-full bg-brand-soft text-brand">
                <UserRound aria-hidden="true" className="size-4" />
              </span>
              <button
                type="button"
                onClick={handleLogout}
                disabled={isPending}
                className="hidden h-10 items-center justify-center rounded-xl border border-line bg-card px-4 text-sm font-semibold text-ink transition-all hover:-translate-y-0.5 hover:border-brand/35 hover:bg-brand-soft disabled:opacity-60 sm:inline-flex"
              >
                {isPending ? "Keluar..." : "Logout"}
              </button>
            </div>
          </div>
        </header>

        <main className="px-5 py-8 sm:px-8 sm:py-10 lg:px-10">
          {children}
        </main>
      </div>
    </div>
  );
}
