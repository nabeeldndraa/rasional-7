import {
  ArrowRight,
  ClipboardCheck,
  Sparkles,
  UsersRound,
} from "lucide-react";

const steps = [
  {
    title: "Input rumah tangga",
    description:
      "Anggaran, jumlah anggota keluarga, lokasi, dan preferensi menjadi dasar.",
    icon: UsersRound,
    tone: "bg-sand",
  },
  {
    title: "Proses rekomendasi",
    description:
      "Pilihan dinilai dengan mempertimbangkan kebutuhan dan ketahanan pangan.",
    icon: Sparkles,
    tone: "bg-signal-soft",
  },
  {
    title: "Hasil yang diperoleh",
    description:
      "Alternatif pangan, rencana konsumsi, dan daftar belanja dapat ditinjau.",
    icon: ClipboardCheck,
    tone: "bg-brand-soft",
  },
];

export function SolutionFlow() {
  return (
    <div className="grid items-stretch gap-4 lg:grid-cols-[1fr_auto_1fr_auto_1fr]">
      {steps.map((step, index) => {
        const Icon = step.icon;
        return (
          <div key={step.title} className="contents">
            <article
              className={`group rounded-3xl border border-line/80 ${step.tone} p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand/35 hover:shadow-[0_18px_45px_-32px_rgba(31,84,58,0.7)]`}
            >
              <span className="grid size-11 place-items-center rounded-2xl bg-card text-brand shadow-sm transition-all duration-300 group-hover:rotate-3 group-hover:scale-105">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-brand">
                Tahap 0{index + 1}
              </p>
              <h3 className="mt-2 text-xl font-semibold text-ink">
                {step.title}
              </h3>
              <p className="mt-3 leading-7 text-muted-foreground">
                {step.description}
              </p>
            </article>
            {index < steps.length - 1 ? (
              <div className="grid place-items-center text-signal">
                <ArrowRight aria-hidden="true" className="size-5 rotate-90 lg:rotate-0" />
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
