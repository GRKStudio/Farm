import Image from "next/image";
import Link from "next/link";

import FuzzyText from "@/components/FuzzyText";

export default function NotFound() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#05070f] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.18),_transparent_60%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,_rgba(14,165,233,0.18),_transparent_65%)] blur-3xl" />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-4xl flex-col items-center justify-center gap-10 px-6 py-16 text-center">
        <div className="flex flex-col items-center gap-8">
          <span className="inline-flex h-24 w-24 items-center justify-center rounded-3xl border border-white/10 bg-white/5 shadow-[0_15px_45px_rgba(56,189,248,0.25)] backdrop-blur">
            <Image src="/favicon.ico" alt="A-Farm logo" width={72} height={72} priority />
          </span>

          <div className="flex flex-col items-center gap-3">
            <FuzzyText fontSize="clamp(4rem, 20vw, 12rem)" color="#7dd3fc" hoverIntensity={0.7}>
              404
            </FuzzyText>
            <span className="text-sm uppercase tracking-[0.6em] text-slate-300/70">error</span>
          </div>
        </div>

        <p className="max-w-xl text-base text-slate-300/80 sm:text-lg">
          Кажется, мы не нашли эту страницу. Проверьте адрес или вернитесь на главную, чтобы продолжить путешествие по A-Farm.
        </p>

        <Link
          href="/"
          className="group inline-flex items-center justify-center rounded-full bg-gradient-to-r from-sky-500 via-sky-400 to-sky-600 px-8 py-3 text-base font-semibold text-slate-900 shadow-[0_12px_30px_rgba(56,189,248,0.35)] transition hover:shadow-[0_16px_45px_rgba(56,189,248,0.45)]"
        >
          Вернуться на главную
        </Link>
      </div>
    </main>
  );
}
