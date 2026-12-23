import { Menu, ShoppingBasket } from "lucide-react";
import Link from "next/link";

const navItems = [
  { href: "/#masalah", label: "Permasalahan" },
  { href: "/#solusi", label: "Solusi" },
  { href: "/#fitur", label: "Fitur" },
  { href: "/#inovasi", label: "Inovasi" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-background/90 backdrop-blur-xl">
      <div className="mx-auto flex h-20 w-full max-w-[1180px] items-center justify-between px-5 sm:px-8 lg:px-10">
        <Link
          href="/"
          className="group flex items-center gap-3 text-ink"
          aria-label="RASIONAL 7.0 - Beranda"
        >
          <span className="grid size-10 place-items-center rounded-xl bg-brand text-brand-foreground shadow-sm transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105">
            <ShoppingBasket aria-hidden="true" className="size-5" />
          </span>
          <span className="leading-none">
            <span className="block text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
              Sistem rekomendasi
            </span>
            <span className="mt-1 block text-lg font-semibold tracking-tight">
              RASIONAL <span className="text-brand">7.0</span>
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Navigasi utama">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="relative text-sm font-medium text-muted-foreground transition-colors hover:text-brand after:absolute after:-bottom-2 after:left-0 after:h-px after:w-0 after:bg-signal after:transition-all hover:after:w-full"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/login"
            className="inline-flex h-10 items-center justify-center rounded-full bg-brand px-5 text-sm font-semibold text-brand-foreground transition-all hover:-translate-y-0.5 hover:bg-brand/90 active:translate-y-0"
          >
            Masuk
          </Link>
        </nav>

        <details className="relative lg:hidden">
          <summary
            className="grid size-10 cursor-pointer list-none place-items-center rounded-full border border-line bg-card text-ink transition-all hover:border-brand/40 hover:bg-brand-soft"
            aria-label="Buka navigasi"
          >
            <Menu aria-hidden="true" className="size-5" />
          </summary>
          <nav
            className="absolute right-0 top-12 w-[min(18rem,calc(100vw-2.5rem))] rounded-2xl border border-line bg-card p-3 shadow-xl"
            aria-label="Navigasi utama mobile"
          >
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="block rounded-xl px-4 py-3 text-sm font-medium text-ink transition-colors hover:bg-brand-soft"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/login"
              className="mt-2 flex h-11 items-center justify-center rounded-xl bg-brand px-4 text-sm font-semibold text-brand-foreground transition-colors hover:bg-brand/90"
            >
              Masuk
            </Link>
          </nav>
        </details>
      </div>
    </header>
  );
}
