import { ShoppingBasket } from "lucide-react";
import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-line/70 bg-ink text-brand-foreground">
      <div className="mx-auto grid w-full max-w-[1180px] gap-8 px-5 py-10 sm:px-8 md:grid-cols-[1fr_auto] md:items-end lg:px-10">
        <div>
          <div className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-xl bg-brand-soft text-brand">
              <ShoppingBasket aria-hidden="true" className="size-4" />
            </span>
            <span className="text-lg font-semibold">RASIONAL 7.0</span>
          </div>
          <p className="mt-4 max-w-xl text-sm leading-6 text-brand-foreground/70">
            Prototype sistem rekomendasi adaptif untuk membantu rumah tangga
            mengoptimalkan anggaran konsumsi pangan.
          </p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-brand-foreground/70">
          <Link className="hover:text-brand-foreground" href="/#masalah">
            Permasalahan
          </Link>
          <Link className="hover:text-brand-foreground" href="/#solusi">
            Solusi
          </Link>
          <Link className="hover:text-brand-foreground" href="/#fitur">
            Fitur
          </Link>
          <Link className="hover:text-brand-foreground" href="/#inovasi">
            Inovasi
          </Link>
          <Link className="hover:text-brand-foreground" href="/login">
            Masuk
          </Link>
        </div>
      </div>
      <div className="border-t border-brand-foreground/10">
        <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-2 px-5 py-5 text-xs text-brand-foreground/55 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
          <span>Prototype akademik RASIONAL 7.0</span>
          <span>Ketahanan pangan · Pilihan konsumen · Rekomendasi adaptif</span>
        </div>
      </div>
    </footer>
  );
}
