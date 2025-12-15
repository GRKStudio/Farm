import Image from "next/image";
import Link from "next/link";

import FuzzyText from "@/components/FuzzyText";

export default function MaintenancePage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#05070f] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(77,163,255,0.22),_transparent_55%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,_rgba(14,165,233,0.18),_transparent_65%)] blur-3xl" />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-4xl flex-col items-center justify-center gap-10 px-6 py-16 text-center">
        <div className="flex flex-col items-center gap-7">
          <span className="inline-flex h-24 w-24 items-center justify-center rounded-3xl border border-white/10 bg-white/5 shadow-[0_15px_45px_rgba(56,189,248,0.25)] backdrop-blur">
            <Image src="/window.svg" alt="Maintenance icon" width={72} height={72} priority />
          </span>

          <div className="flex flex-col items-center gap-3">
            <FuzzyText fontSize="clamp(3.5rem, 18vw, 10rem)" color="#7dd3fc" hoverIntensity={0.6}>
              503
            </FuzzyText>
            <span className="text-sm uppercase tracking-[0.55em] text-slate-300/70">maintenance</span>
          </div>
        </div>

        <div className="flex flex-col items-center gap-4">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Технические работы</h1>
          <p className="max-w-xl text-base text-slate-300/80 sm:text-lg">
            Мы обновляем платформу A-Farm: улучшаем стабильность, ускоряем загрузку и готовим новые возможности.
            Пожалуйста, попробуйте зайти позже.
          </p>
        </div>

        <div className="flex w-full max-w-md flex-col gap-3 sm:flex-row">
          <Link
            href="/"
            className="group inline-flex flex-1 items-center justify-center rounded-full bg-gradient-to-r from-sky-500 via-sky-400 to-sky-600 px-8 py-3 text-base font-semibold text-slate-900 shadow-[0_12px_30px_rgba(56,189,248,0.35)] transition hover:shadow-[0_16px_45px_rgba(56,189,248,0.45)]"
          >
            Вернуться на главную
          </Link>
          <button
            type="button"
            disabled
            className="inline-flex flex-1 items-center justify-center rounded-full border border-white/10 bg-white/5 px-8 py-3 text-base font-semibold text-slate-200/70 backdrop-blur transition disabled:cursor-not-allowed"
            title="Скоро здесь будет переход на страницу статуса работ"
          >
            Скоро
          </button>
        </div>

        <div className="max-w-2xl rounded-3xl border border-white/10 bg-white/5 px-6 py-5 text-left text-sm text-slate-200/80 backdrop-blur">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              Статус: работы в процессе
            </span>
            <span className="text-slate-400">Если вам срочно — попробуйте обновить страницу через пару минут.</span>
          </div>
        </div>
      </div>
    </main>
  );
}

