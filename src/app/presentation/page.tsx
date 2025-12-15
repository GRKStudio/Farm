"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

export default function PresentationPage() {
  const slides = useMemo(
    () => [
      {
        title: "Презентация",
        subtitle: "A-Farm — платформа для умной фермы",
        bullets: [
          "Мониторинг устройств и зон в реальном времени",
          "Управление поливом и сценариями автоматизации",
          "Аналитика показателей и история телеметрии",
        ],
      },
      {
        title: "Проблема",
        subtitle: "Ферме нужна прозрачность и контроль",
        bullets: [
          "Данные разрознены: датчики, контроллеры, журналы",
          "Сложно быстро понять, где и что происходит",
          "Реакция на инциденты занимает слишком много времени",
        ],
      },
      {
        title: "Решение",
        subtitle: "Единое окно управления",
        bullets: [
          "Дашборд состояния зон и устройств",
          "Управление действиями: запуск, пауза, расписание",
          "События и уведомления о отклонениях",
        ],
      },
      {
        title: "Мониторинг",
        subtitle: "Данные здесь и сейчас",
        bullets: [
          "Температура, влажность, давление, расход",
          "Статус клапанов и контроллеров",
          "Визуальные индикаторы и быстрые фильтры",
        ],
      },
      {
        title: "Аналитика",
        subtitle: "История и тренды",
        bullets: [
          "Графики по периодам и сравнение зон",
          "Поиск аномалий и причин отклонений",
          "Экспорт данных для отчётности",
        ],
      },
      {
        title: "Автоматизация",
        subtitle: "Сценарии и правила",
        bullets: [
          "Расписания и условия запуска",
          "Лимиты, защита от ошибок, безопасные стопы",
          "Шаблоны сценариев для типовых культур",
        ],
      },
      {
        title: "Интеграции",
        subtitle: "Подключение и расширение",
        bullets: [
          "Поддержка разных контроллеров и протоколов",
          "API для внешних систем и мобильных клиентов",
          "Роли и доступы для команды",
        ],
      },
      {
        title: "Дальше",
        subtitle: "Что будет добавлено",
        bullets: [
          "Страница статуса работ и инцидентов",
          "Настраиваемые отчёты и алерты",
          "Больше визуализаций и виджетов",
        ],
      },
    ],
    [],
  );

  const [slideIndex, setSlideIndex] = useState(0);

  const goPrev = useCallback(() => {
    setSlideIndex((current) => Math.max(0, current - 1));
  }, []);

  const goNext = useCallback(() => {
    setSlideIndex((current) => Math.min(slides.length - 1, current + 1));
  }, [slides.length]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;

      if (event.key === "ArrowRight" || event.key === "PageDown" || event.key === " " || event.key === "Enter") {
        event.preventDefault();
        goNext();
        return;
      }

      if (event.key === "ArrowLeft" || event.key === "PageUp" || event.key === "Backspace") {
        event.preventDefault();
        goPrev();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNext, goPrev]);

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#05070f] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(77,163,255,0.22),_transparent_55%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,_rgba(14,165,233,0.18),_transparent_65%)] blur-3xl" />

      <div className="relative z-10 flex min-h-screen w-full flex-col gap-6 px-6 py-10">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center justify-between gap-4">
            <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">A-Farm</h1>
            <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200/80 backdrop-blur">
              {slideIndex + 1} / {slides.length}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 px-5 py-2 text-sm font-semibold text-slate-100/90 backdrop-blur transition hover:bg-white/10"
            >
              На главную
            </Link>
            <button
              type="button"
              onClick={goPrev}
              disabled={slideIndex === 0}
              className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 px-5 py-2 text-sm font-semibold text-slate-100/90 backdrop-blur transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Предыдущий
            </button>
            <button
              type="button"
              onClick={goNext}
              disabled={slideIndex === slides.length - 1}
              className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-sky-500 via-sky-400 to-sky-600 px-5 py-2 text-sm font-semibold text-slate-900 shadow-[0_12px_30px_rgba(56,189,248,0.25)] transition hover:shadow-[0_16px_45px_rgba(56,189,248,0.35)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              Следующий
            </button>
          </div>
        </header>

        <section className="flex flex-1 items-center justify-center">
          <div
            className="relative overflow-hidden rounded-[2.5rem] border border-white/10 bg-white/5 backdrop-blur"
            style={{
              width: "min(calc(100vw - 48px), calc((100vh - 240px) * 16 / 9))",
              aspectRatio: "16 / 9",
            }}
          >
            <div
              className="flex h-full w-full transition-transform duration-500 ease-out motion-reduce:transition-none"
              style={{ transform: `translateX(-${slideIndex * 100}%)` }}
            >
              {slides.map((slide, index) => (
                <article
                  key={`${slide.title}-${index}`}
                  className="flex h-full w-full shrink-0 flex-col justify-center px-[clamp(1.25rem,3.2vw,4.5rem)] py-[clamp(1.25rem,2.6vw,3.5rem)]"
                >
                  <div className="w-full" style={{ maxWidth: "min(1500px, 92%)" }}>
                    <h2
                      className="font-semibold tracking-tight"
                      style={{ fontSize: "clamp(2.25rem, 3.2vw, 4rem)", lineHeight: 1.05 }}
                    >
                      {slide.title}
                    </h2>
                    <p
                      className="mt-4 text-slate-200/80"
                      style={{ fontSize: "clamp(1.1rem, 1.35vw, 1.75rem)", lineHeight: 1.35 }}
                    >
                      {slide.subtitle}
                    </p>
                    <ul
                      className="mt-8 list-disc space-y-[clamp(0.5rem,0.8vw,1rem)] pl-5 text-slate-100/85"
                      style={{ fontSize: "clamp(1rem, 1.05vw, 1.35rem)", lineHeight: 1.45 }}
                    >
                      {slide.bullets.map((bullet) => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>

            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#05070f] via-[#05070f]/40 to-transparent" />
          </div>
        </section>

        <footer className="text-center text-xs text-slate-400/90">
          Управление: ←/→, PageUp/PageDown, Space/Enter
        </footer>
      </div>
    </main>
  );
}
