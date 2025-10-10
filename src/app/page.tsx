import Image from "next/image";
import Link from "next/link";
import CardSwap, { Card } from "@/components/ui/card-swap";
import TextType from "@/components/ui/text-type";
import { Leaf, Radar, Droplet } from "lucide-react";
import type { LucideIcon } from "lucide-react";

const heroCards: Array<{
  title: string;
  caption: string;
  image: string;
  icon: LucideIcon;
}> = [
  {
    title: "Живой мониторинг",
    caption: "Зона 1 • полив работает",
    image: "https://storage.yandexcloud.net/grkstudio/%D0%A1%D0%BD%D0%B8%D0%BC%D0%BE%D0%BA%20%D1%8D%D0%BA%D1%80%D0%B0%D0%BD%D0%B0%202025-09-28%20215941.png",
    icon: Radar,
  },
  {
    title: "История влажности",
    caption: "График • последние 24 часа",
    image: "https://storage.yandexcloud.net/grkstudio/%D1%86%D1%84%D0%B2.png",
    icon: Leaf,
  },
  {
    title: "Професиональные инструменты",
    caption: "Расширенные • для продвинутых",
    image: "https://storage.yandexcloud.net/grkstudio/qws.png",
    icon: Droplet,
  },
];

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#05070f] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(77,163,255,0.22),_transparent_55%)]" />
      <div className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-[640px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,_rgba(56,189,248,0.4),_transparent_70%)] blur-3xl lg:block" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl flex-col items-center phone px-6 py-4 md:py-24 lg:flex-row lg:items-center lg:justify-between lg:gap-20">
        <section className="flex w-full max-w-xl flex-1 flex-col gap-8 text-center lg:text-left">
          <div className="flex flex-col items-center gap-3 lg:items-start">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200/80 backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Платформа A-Farm на связи
            </span>
            <TextType
              as="h1"
              text={[
                "Удобные инструменты для умной фермы",
                "Контроль, аналитика и автоматизация",
              ]}
              textColors={["#f8fafc", "#7dd3fc", "#e2e8f0"]}
              className="text-4xl font-bold leading-tight tracking-tight text-center sm:text-5xl lg:text-left lg:text-6xl"
              pauseDuration={2600}
            />
          </div>

          <p className="text-lg text-slate-300/90 sm:text-xl">
            Собирайте телеметрию, управляйте зонами полива и следите за ключевыми показателями роста — всё в одном окне. Платформа A-Farm помогает принимать решения быстрее и точнее.
          </p>

          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-start">
            <Link
              href="/login"
              className="group inline-flex items-center justify-center rounded-full bg-gradient-to-r from-sky-500 via-sky-400 to-sky-600 px-7 py-3 text-base font-semibold text-slate-900 shadow-[0_12px_30px_rgba(56,189,248,0.35)] transition hover:shadow-[0_16px_45px_rgba(56,189,248,0.45)]"
            >
              Войти
            </Link>
            <span className="text-sm text-slate-400">
              Начните с мониторинга устройств в режиме реального времени
            </span>
          </div>
        </section>

        <section className="flex w-full flex-1 items-center justify-center">
          <div className="relative flex h-[min(60vw,_420px)] w-[min(80vw,_520px)] items-center justify-center">
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-sky-500/20 via-transparent to-sky-500/10 blur-3xl" />
            <CardSwap
              width="min(80vw, 520px)"
              height="min(72vw, 380px)"
              cardDistance={70}
              verticalDistance={80}
              delay={4800}
              className="h-full"
            >
              {heroCards.map(({ title, caption, image, icon: Icon }) => (
                <Card key={title} className="overflow-hidden bg-[#0c162e]/80 backdrop-blur">
                  <div className="flex h-full w-full flex-col overflow-hidden">
                    <div className="flex items-center justify-between border-b border-white/5 bg-gradient-to-r from-white/10 to-transparent px-4 py-3 text-sm text-slate-100/90">
                      <div className="flex items-center gap-2 font-medium">
                        <Icon className="h-4 w-4 text-sky-300" />
                        {title}
                      </div>
                      <span className="text-xs text-slate-300/70">Live</span>
                    </div>
                    <div className="relative flex-1">
                      <span className="absolute inset-x-0 bottom-0 z-10 h-24 bg-gradient-to-t from-[#05070f] via-[#05070f]/20 to-transparent" />
                      <Image
                        src={image}
                        alt={title}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 80vw, 520px"
                      />
                      <div className="absolute bottom-4 left-4 right-4 z-20 flex items-center justify-between rounded-xl bg-black/50 px-3 py-2 text-xs text-slate-100/80 backdrop-blur-md">
                        <span>{caption}</span>
                        <span className="flex items-center gap-1 text-emerald-300">
                          ●
                          Онлайн
                        </span>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </CardSwap>
          </div>
        </section>
      </div>
    </main>
  );
}
