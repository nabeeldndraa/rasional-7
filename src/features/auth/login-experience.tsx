import { ArrowLeft, ShoppingBasket, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { demoAccount } from "./demo-account";
import { LoginForm } from "./login-form";

export function LoginExperience() {
  return (
    <main className="min-h-screen bg-background lg:grid lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden min-h-screen overflow-hidden lg:block">
        <Image
          src="/assets/bg%202.jpeg"
          alt="Rumah tangga mengatur kebutuhan pangan dan anggaran"
          fill
          priority
          sizes="55vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/92 via-ink/72 to-ink/25" />
        <div className="relative z-10 flex min-h-screen flex-col justify-between p-12 text-brand-foreground">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-brand-foreground/75 transition-colors hover:text-brand-foreground"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Kembali ke landing page
          </Link>
          <div className="max-w-xl">
            <span className="grid size-12 place-items-center rounded-2xl bg-signal text-ink">
              <ShoppingBasket aria-hidden="true" className="size-5" />
            </span>
            <p className="mt-7 text-xs font-bold uppercase tracking-[0.22em] text-signal">
              RASIONAL 7.0
            </p>
            <h1 className="mt-4 text-balance text-5xl font-semibold leading-[1.05] tracking-tight">
              Pangan tepat, anggaran terarah.
            </h1>
            <p className="mt-6 max-w-lg leading-7 text-brand-foreground/72">
              Masuk untuk melihat struktur dashboard prototype dan simulasi
              ringkasan rekomendasi pangan.
            </p>
          </div>
          <p className="flex items-center gap-2 text-xs text-brand-foreground/55">
            <Sparkles aria-hidden="true" className="size-4 text-signal" />
            Prototype demonstrasi — belum menggunakan autentikasi produksi.
          </p>
        </div>
      </section>

      <section className="relative flex min-h-screen items-center overflow-hidden bg-gradient-to-br from-background via-brand-soft/45 to-signal-soft/65 px-5 py-10 sm:px-8 lg:px-12">
        <div
          aria-hidden="true"
          className="absolute -right-24 -top-24 size-72 rounded-full border-[52px] border-signal/20"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-28 -left-20 size-80 rounded-full bg-brand-soft/55 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="absolute right-8 top-1/3 size-24 rounded-full border border-brand/15 bg-card/35"
        />

        <div className="relative z-10 mx-auto w-full max-w-md rounded-[2rem] border border-card/70 bg-background/65 p-6 shadow-[0_24px_70px_-50px_rgba(31,84,58,0.55)] backdrop-blur-sm sm:p-8">
          <div className="flex items-center justify-between lg:hidden">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-brand"
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
              Landing page
            </Link>
            <span className="grid size-10 place-items-center rounded-xl bg-brand text-brand-foreground">
              <ShoppingBasket aria-hidden="true" className="size-4" />
            </span>
          </div>

          <div className="mt-10 lg:mt-0">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand">
              Demo login
            </p>
            <h2 className="mt-4 text-balance text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Masuk ke RASIONAL 7.0
            </h2>
            <p className="mt-4 leading-7 text-muted-foreground">
              Gunakan akun demo untuk membuka dashboard prototype.
            </p>
          </div>

          <LoginForm />

          <div className="mt-8 rounded-2xl border border-signal/35 bg-signal-soft p-5">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-ink/65">
              Akun demo
            </p>
            <div className="mt-3 grid gap-2 text-sm text-ink">
              <p>
                <span className="text-muted-foreground">Email:</span>{" "}
                <span className="font-semibold">{demoAccount.email}</span>
              </p>
              <p>
                <span className="text-muted-foreground">Password:</span>{" "}
                <span className="font-semibold">{demoAccount.password}</span>
              </p>
            </div>
          </div>

          <p className="mt-6 text-xs leading-5 text-muted-foreground">
            Autentikasi demo ini hanya untuk demonstrasi. Password tidak
            disimpan ke localStorage dan belum menggunakan keamanan produksi.
          </p>
        </div>
      </section>
    </main>
  );
}
