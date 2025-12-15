"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

function CodcLogoLetter({ kind }: { kind: "cLeft" | "o" | "d" | "cRight" }) {
  const common = {
    stroke: "url(#g)",
    strokeWidth: 70,
    fill: "none",
    strokeLinecap: "butt" as const,
    strokeLinejoin: "round" as const,
  };

  return (
    <svg viewBox="0 0 300 300" aria-hidden style={{ display: "block", height: "1em", width: "auto" }}>
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="300" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#2dd4bf" />
          <stop offset="1" stopColor="#38bdf8" />
        </linearGradient>
      </defs>
      {kind === "cLeft" && <path d="M 205 55 A 110 110 0 1 0 205 245" {...common} />}
      {kind === "o" && <circle cx="150" cy="150" r="110" {...common} />}
      {kind === "d" && <path d="M 95 245 L 95 55 L 150 55 A 110 110 0 0 1 150 245 L 95 245" {...common} />}
      {kind === "cRight" && <path d="M 95 245 A 110 110 0 1 0 95 55" {...common} />}
    </svg>
  );
}

function CodcLogo({ revealedCount }: { revealedCount: number }) {
  const letters: Array<ReactNode> = [
    <CodcLogoLetter key="cLeft" kind="cLeft" />,
    <CodcLogoLetter key="o" kind="o" />,
    <CodcLogoLetter key="d" kind="d" />,
    <CodcLogoLetter key="cRight" kind="cRight" />,
  ];

  return (
    <span
      aria-hidden
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "0.12em",
        filter: "drop-shadow(0 18px 60px rgba(45, 212, 191, 0.22))",
        transform: "translateY(0.05em)",
      }}
    >
      {letters.slice(0, Math.max(0, Math.min(4, revealedCount)))}
    </span>
  );
}

export default function PresentationPage() {
  const [isStarted, setIsStarted] = useState(false);
  const [taglineText, setTaglineText] = useState("");
  const [introComplete, setIntroComplete] = useState(false);
  const [logoStep, setLogoStep] = useState(0);
  const [introLogoWidthPx, setIntroLogoWidthPx] = useState(0);
  const [introFullWidthPx, setIntroFullWidthPx] = useState(0);
  const [introCurrentWidthPx, setIntroCurrentWidthPx] = useState(0);
  const [introShifted, setIntroShifted] = useState(false);
  const [cursorVisible, setCursorVisible] = useState(true);

  const slideFrameRef = useRef<HTMLDivElement | null>(null);
  const logoMeasureRef = useRef<HTMLSpanElement | null>(null);
  const taglineMeasureRef = useRef<HTMLSpanElement | null>(null);
  const introMetricsRef = useRef<{ logoWidth: number; fullWidth: number } | null>(null);

  const introTaglineFinal = " - код изменяющий будущее";

  const computeIntroMetrics = useCallback(() => {
    const slideWidth = slideFrameRef.current?.getBoundingClientRect().width ?? 0;
    const logoWidth = logoMeasureRef.current?.getBoundingClientRect().width ?? 0;
    const taglineWidth = taglineMeasureRef.current?.getBoundingClientRect().width ?? 0;

    if (!slideWidth || !taglineWidth || !logoWidth) return null;

    const maxWidth = slideWidth * 0.92;
    const safeLogoWidth = Math.min(logoWidth, maxWidth);
    const safeFullWidth = Math.min(logoWidth + taglineWidth, maxWidth);
    return { logoWidth: safeLogoWidth, fullWidth: safeFullWidth };
  }, []);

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
    if (!isStarted) return;
    setSlideIndex((current) => Math.max(0, current - 1));
  }, [isStarted]);

  const goNext = useCallback(() => {
    if (!isStarted) return;
    setSlideIndex((current) => Math.min(slides.length - 1, current + 1));
  }, [isStarted, slides.length]);

  const startPresentation = useCallback(() => {
    setIsStarted(true);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (!isStarted) return;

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
  }, [goNext, goPrev, isStarted]);

  useEffect(() => {
    if (!isStarted) return;

    setSlideIndex(0);
    setLogoStep(0);
    setTaglineText("");
    setIntroComplete(false);
    setIntroShifted(false);

    window.requestAnimationFrame(() => {
      const metrics = computeIntroMetrics();
      if (!metrics) return;
      introMetricsRef.current = metrics;
      setIntroLogoWidthPx(metrics.logoWidth);
      setIntroFullWidthPx(metrics.fullWidth);
      setIntroCurrentWidthPx(metrics.logoWidth);
    });

    let i = 0;
    let delayTimer: number | undefined;
    let fastTimer: number | undefined;

    const slowTimer = window.setInterval(() => {
      i += 1;
      setLogoStep(i);

      if (i >= 4) {
        window.clearInterval(slowTimer);
        setIntroShifted(true);
        const metrics = introMetricsRef.current ?? computeIntroMetrics();
        if (metrics) introMetricsRef.current = metrics;
        setIntroCurrentWidthPx(metrics?.fullWidth ?? introFullWidthPx);

        delayTimer = window.setTimeout(() => {
          let j = 0;
          fastTimer = window.setInterval(() => {
            j += 1;
            setTaglineText(introTaglineFinal.slice(0, j));
            if (j >= introTaglineFinal.length) {
              window.clearInterval(fastTimer);
              setTaglineText(introTaglineFinal);
              setIntroComplete(true);
            }
          }, 22);
        }, 420);
      }
    }, 180);

    return () => {
      window.clearInterval(slowTimer);
      if (delayTimer) window.clearTimeout(delayTimer);
      if (fastTimer) window.clearInterval(fastTimer);
    };
  }, [computeIntroMetrics, introTaglineFinal, isStarted]);

  useEffect(() => {
    if (!isStarted) return;

    const timer = window.setInterval(() => {
      setCursorVisible((current) => !current);
    }, 520);

    return () => window.clearInterval(timer);
  }, [isStarted]);

  useEffect(() => {
    if (!isStarted) return;
    const onResize = () => {
      const metrics = computeIntroMetrics();
      if (!metrics) return;
      introMetricsRef.current = metrics;
      setIntroLogoWidthPx(metrics.logoWidth);
      setIntroFullWidthPx(metrics.fullWidth);
      setIntroCurrentWidthPx(introShifted ? metrics.fullWidth : metrics.logoWidth);
    };

    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [computeIntroMetrics, introShifted, isStarted]);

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
              disabled={!isStarted || slideIndex === 0}
              className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 px-5 py-2 text-sm font-semibold text-slate-100/90 backdrop-blur transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Предыдущий
            </button>
            <button
              type="button"
              onClick={goNext}
              disabled={!isStarted || slideIndex === slides.length - 1}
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
              cursor: isStarted ? "default" : "pointer",
            }}
            role="button"
            tabIndex={0}
            aria-label={isStarted ? "Слайд презентации" : "Нажмите, чтобы запустить презентацию"}
            onClick={() => {
              if (!isStarted) startPresentation();
            }}
            onKeyDown={(event) => {
              if (isStarted) return;
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                startPresentation();
              }
            }}
            ref={slideFrameRef}
          >
            <div
              className="flex h-full w-full transition-transform duration-500 ease-out motion-reduce:transition-none"
              style={{ transform: `translateX(-${slideIndex * 100}%)` }}
            >
              {slides.map((slide, index) => {
                if (index === 0) {
                  const displayTagline = introComplete ? introTaglineFinal : taglineText;

                  return (
                    <article
                      key={`${slide.title}-${index}`}
                      className="relative flex h-full w-full shrink-0 flex-col items-center justify-center px-[clamp(1.25rem,3.2vw,4.5rem)] py-[clamp(1.25rem,2.6vw,3.5rem)]"
                    >
                      <div
                        className="absolute inset-0"
                        style={{
                          background:
                            "radial-gradient(circle at 30% 35%, rgba(45, 212, 191, 0.25), transparent 55%), radial-gradient(circle at 70% 55%, rgba(56, 189, 248, 0.20), transparent 60%)",
                        }}
                      />

                      {!isStarted && (
                        <div className="absolute left-1/2 top-6 z-20 w-[min(92%,980px)] -translate-x-1/2">
                          <div className="flex items-center justify-between gap-4 rounded-full border border-white/10 bg-black/35 px-5 py-3 text-sm text-slate-100/90 backdrop-blur">
                            <span className="font-semibold">
                              Нажмите на презентацию, чтобы запустить
                            </span>
                            <span className="rounded-full bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-slate-100/80">
                              Нажать
                            </span>
                          </div>
                        </div>
                      )}

                      <div className="relative z-10 flex w-full flex-col items-center justify-center gap-6">
                        <div className="flex w-full justify-center">
                          <div
                            style={{
                              width: introCurrentWidthPx
                                ? `min(92%, ${introCurrentWidthPx}px)`
                                : introLogoWidthPx
                                  ? `min(92%, ${introLogoWidthPx}px)`
                                  : "auto",
                              transition: "width 420ms ease-out",
                            }}
                          >
                            <div
                              style={{
                                display: "flex",
                                alignItems: "baseline",
                                justifyContent: introShifted ? "flex-start" : "center",
                                gap: "0.3em",
                                fontFamily:
                                  "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, \"Liberation Mono\", \"Courier New\", monospace",
                                fontWeight: 700,
                                fontSize: "clamp(1.2rem, 4.2vw, 4.8rem)",
                                lineHeight: 1.05,
                                letterSpacing: "0.02em",
                                color: "rgba(45, 212, 191, 0.95)",
                                whiteSpace: "pre",
                                userSelect: "none",
                                textShadow: "0 18px 60px rgba(0, 0, 0, 0.45)",
                              }}
                              aria-label="CODC"
                            >
                              <CodcLogo revealedCount={introComplete ? 4 : logoStep} />
                              <span>{displayTagline}</span>
                              <span style={{ opacity: cursorVisible && isStarted ? 1 : 0 }} aria-hidden>
                                _
                              </span>
                            </div>
                          </div>
                        </div>

                        <span
                          ref={logoMeasureRef}
                          style={{
                            position: "absolute",
                            visibility: "hidden",
                            whiteSpace: "pre",
                            fontFamily:
                              "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, \"Liberation Mono\", \"Courier New\", monospace",
                            fontWeight: 700,
                            fontSize: "clamp(1.2rem, 4.2vw, 4.8rem)",
                            lineHeight: 1.05,
                            letterSpacing: "0.02em",
                            pointerEvents: "none",
                          }}
                        >
                          <CodcLogo revealedCount={4} />
                        </span>
                        <span
                          ref={taglineMeasureRef}
                          style={{
                            position: "absolute",
                            visibility: "hidden",
                            whiteSpace: "pre",
                            fontFamily:
                              "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, \"Liberation Mono\", \"Courier New\", monospace",
                            fontWeight: 700,
                            fontSize: "clamp(1.2rem, 4.2vw, 4.8rem)",
                            lineHeight: 1.05,
                            letterSpacing: "0.02em",
                            pointerEvents: "none",
                          }}
                        >
                          {introTaglineFinal}
                        </span>

                        <div className="max-w-[min(1200px,92%)] text-center text-slate-200/70" style={{ fontSize: "clamp(0.95rem, 1.25vw, 1.25rem)" }}>
                          {isStarted ? "←/→ для переключения слайдов" : "Готово к запуску"}
                        </div>
                      </div>
                    </article>
                  );
                }

                return (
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
                );
              })}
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
