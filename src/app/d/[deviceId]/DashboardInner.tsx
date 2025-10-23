// app/d/[deviceId]/DashboardInner.tsx
"use client";

import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { useMQTT } from "@/components/MQTTProvider";
import TelemetryChart from "@/components/TelemetryChart";
import Zones from "@/components/Zones";
import { MagicBentoCard, MagicBentoSpotlight } from "@/components/MagicBento";
import {
  parseStatusLine,
  type ZonesMap,
  type ZoneState,
} from "@/lib/telemetry";

type Point = { ts: number; v: number };
type Series = Record<string, Point[]>;
type LightCycle = { on: number; off: number };

const hoursToLoad = 24;
const DEFAULT_SENSOR_ORDER = Array.from({ length: 6 }, (_, i) => `S${i + 1}`);
const RANKING_OPTIONS = [
  { value: "name-asc", label: "По названию (1-6)" },
  { value: "name-desc", label: "По названию (6-1)" },
  { value: "humidity-asc", label: "По влажности (min-max)" },
  { value: "humidity-desc", label: "По влажности (max-min)" },
] as const;

type RankingMode = (typeof RANKING_OPTIONS)[number]["value"];
type SensorRank = { sensor: string; value: number | null; ts: number | null };

const DEFAULT_LIGHT_ON_SECONDS = 60;
const DEFAULT_LIGHT_OFF_SECONDS = 30;
const MIN_LIGHT_ON_SECONDS = 30;
const MIN_LIGHT_OFF_SECONDS = 30;

export default function DashboardInner({ deviceId }: { deviceId: string }) {
  const { status: brokerStatus, topics, messages, connect, disconnect, publishCmd } = useMQTT();

  // MQTT (по умолчанию публичный WSS HiveMQ)
  const [host, setHost] = useState("m7.wqtt.ru");
  const [port, setPort] = useState("20879");
  const [path, setPath] = useState("/mqtt");
  const [clientId, setClientId] = useState("");

  const [username, setUsername] = useState(() => process.env.NEXT_PUBLIC_MQTT_USERNAME ?? "u_26BACK");
  const [password, setPassword] = useState(() => process.env.NEXT_PUBLIC_MQTT_PASSWORD ?? "cUBaMYlK");

  // Данные интерфейса
  const [series, setSeries] = useState<Record<string, { ts: number; v: number }[]>>({});
  const [zones, setZones] = useState<ZonesMap>(new Map());
  const [flags, setFlags] = useState<{ pump?: string; light?: string; fill?: string; water?: string }>({});
  const [rankingMode, setRankingMode] = useState<RankingMode>("name-asc");
  const [rankingControlsOpen, setRankingControlsOpen] = useState(false);
  const [lightCycle, setLightCycle] = useState<LightCycle>({
    on: DEFAULT_LIGHT_ON_SECONDS,
    off: DEFAULT_LIGHT_OFF_SECONDS,
  });
  const [lightCycleInput, setLightCycleInput] = useState<{ on: string; off: string }>({
    on: String(DEFAULT_LIGHT_ON_SECONDS),
    off: String(DEFAULT_LIGHT_OFF_SECONDS),
  });
  const [isLightCyclePending, setIsLightCyclePending] = useState(false);
  const bentoRef = useRef<HTMLDivElement | null>(null);
  const autoConnectDeviceRef = useRef<string | null>(null);
  const lightCyclePendingTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (lightCyclePendingTimerRef.current) {
        window.clearTimeout(lightCyclePendingTimerRef.current);
        lightCyclePendingTimerRef.current = null;
      }
    };
  }, []);

const INGEST_QS_TOKEN = "queriembtr";

useEffect(() => {
  let abort = false;
  (async () => {
    if (!deviceId) return;
    try {
      const r = await fetch(`/api/history?deviceId=${encodeURIComponent(deviceId)}&hours=${hoursToLoad}`);
      const j = await r.json();
      if (!abort && j?.ok && j.series) setSeries(j.series as Series);
    } catch {}
  })();
  return () => { abort = true; };
}, [deviceId]);

useEffect(() => {
  if (!deviceId) return;
  const t = setInterval(async () => {
    try {
      const r = await fetch(`/api/history?deviceId=${encodeURIComponent(deviceId)}&hours=${hoursToLoad}`);
      const j = await r.json();
      if (j?.ok && j.series) setSeries(j.series as Series);
    } catch {}
  }, 10_000);
  return () => clearInterval(t);
}, [deviceId]);


// ---- буфер веб-ингеста ----
/*const ingestBufferRef = useRef<{ sensor: string; ts: number; v: number }[]>([]);
const ingestTimerRef = useRef<number | null>(null);

function enqueueIngest(payloadPoints: { sensor: string; ts: number; v: number }[]) {
  ingestBufferRef.current.push(...payloadPoints);
  if (!ingestTimerRef.current) {
    ingestTimerRef.current = window.setTimeout(() => {
      const points = ingestBufferRef.current.splice(0, ingestBufferRef.current.length);
      if (!points.length) { ingestTimerRef.current = null; return; }

      const body = JSON.stringify({ deviceId, points });
      const url = `/api/mqtt-ingest?token=${encodeURIComponent(INGEST_QS_TOKEN)}`;

      const ok = navigator.sendBeacon(url, new Blob([body], { type: "application/json" }));
      if (!ok) {
        fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body }).catch(() => {});
      }
      ingestTimerRef.current = null;
    }, 2000);
  }
}*/

// ---- единая обработка парснутого статуса ----
function handleParsedStatus(parsed: { ts: number; values: Record<string, number> }) {
  const { ts, values } = parsed;

  setSeries(prev => {
    const next: Series = { ...prev };
    for (const [sensor, v] of Object.entries(values)) {
      (next[sensor] ||= []).push({ ts, v });
      if (next[sensor].length > 20000) next[sensor] = next[sensor].slice(-20000);
    }
    return next;
  });

  /*const points = Object.entries(values).map(([sensor, v]) => ({ sensor, ts, v }));
  enqueueIngest(points);*/
}

// ---- интегрируй сюда свой парсер MQTT ----
// пример:
function onMqttMessage(topic: string, payloadStr: string) {
  const values: Record<string, number> = {};
  let ts = Date.now();
  payloadStr.split(",").forEach(kv => {
    const [k, raw] = kv.split("=");
    if (!k || raw == null) return;
    if (k === "ts") ts = Number(raw);
    else if (/^S[1-6]$/.test(k)) values[k] = Number(raw);
  });
  handleParsedStatus({ ts, values });
}


  // Статус брокера (бейдж)
  const brokerBadge = useMemo(() => {
    const tone =
      brokerStatus === "online" ? "smart-ok" :
      brokerStatus === "reconnecting" ? "smart-warn" :
      brokerStatus === "error" ? "smart-err" : "";
    return <span className={`smart-badge ${tone}`}>Брокер: {brokerStatus}</span>;
  }, [brokerStatus]);

  // Парсинг новых сообщений статуса -> графики, зоны, флаги
  useEffect(() => {
    const last = messages.at(-1);
    if (!last || !topics.status || last.topic !== topics.status) return;

    onMqttMessage(last.topic, last.text);

    const { zones: parsed, flags: f } = parseStatusLine(last.text);
    if (parsed.length === 0 && !f.pump && !f.light && !f.fill && !f.water) return;

    // обновление зон (Z1..Z6)
    setZones((prev) => {
      const next = new Map(prev) as ZonesMap;
      parsed.forEach(({ k, min, max, mode }) => next.set(k, { min, max, mode }));
      return next;
    });

    // обновление флагов
    if (f.pump || f.light || f.fill || f.water) setFlags(f);
  }, [messages, topics.status, onMqttMessage]);

  useEffect(() => {
    if (!topics.status) return;

    for (let i = messages.length - 1; i >= 0; i -= 1) {
      const message = messages[i];
      if (message.topic !== topics.status) continue;

      const text = message.text;
      let parsed: LightCycle | null = null;
      const directMatch = /LIGHTCYCLE\s+(\d+)\s+(\d+)/i.exec(text);
      if (directMatch) {
        parsed = { on: Number(directMatch[1]), off: Number(directMatch[2]) };
      } else {
        const cycleMatch = /LIGHT\s*cycle\s+(\d+)\s*s?\/\s*(\d+)\s*s?/i.exec(text);
        if (cycleMatch) {
          parsed = { on: Number(cycleMatch[1]), off: Number(cycleMatch[2]) };
        }
      }
      if (!parsed) continue;

      setLightCycle((prev) => (prev.on === parsed.on && prev.off === parsed.off ? prev : parsed));
      setLightCycleInput((prev) => {
        const nextOn = String(parsed.on);
        const nextOff = String(parsed.off);
        if (prev.on === nextOn && prev.off === nextOff) return prev;
        return { on: nextOn, off: nextOff };
      });

      if (lightCyclePendingTimerRef.current) {
        window.clearTimeout(lightCyclePendingTimerRef.current);
        lightCyclePendingTimerRef.current = null;
      }
      setIsLightCyclePending(false);
      break;
    }
  }, [messages, topics.status]);

  // Автоподключение при первом открытии страницы
  useEffect(() => {
    if (!deviceId) return;
    if (autoConnectDeviceRef.current === deviceId) return;

    autoConnectDeviceRef.current = deviceId;

    connect({
      host,
      port,
      path,
      clientId,
      deviceId,
      username,
      password,
    });
  }, [connect, deviceId, host, port, path, clientId, username, password]);

  // Действия
  const handleConnect = () => connect({ host, port, path, clientId, deviceId, username, password });
  const handleDisconnect = () => disconnect();

  const sendShow = () => publishCmd("SHOW");
  const sendLight = (mode: "ON" | "OFF" | "AUTO") => publishCmd(`LIGHT ${mode}`);
  const sendPump  = (mode: "ON" | "OFF" | "AUTO") => publishCmd(`PUMP ${mode}`);

  const lightCycleOnSeconds = Number.parseInt(lightCycleInput.on, 10);
  const lightCycleOffSeconds = Number.parseInt(lightCycleInput.off, 10);
  const isLightCycleOnInvalid = Number.isNaN(lightCycleOnSeconds);
  const isLightCycleOffInvalid = Number.isNaN(lightCycleOffSeconds);

  let lightCycleValidationError: string | null = null;
  if (isLightCycleOnInvalid || isLightCycleOffInvalid) {
    lightCycleValidationError = "Введите длительность в секундах.";
  } else if (lightCycleOnSeconds < MIN_LIGHT_ON_SECONDS) {
    lightCycleValidationError = `Минимум работы: ${MIN_LIGHT_ON_SECONDS} с`;
  } else if (lightCycleOffSeconds < MIN_LIGHT_OFF_SECONDS) {
    lightCycleValidationError = `Минимум отдыха: ${MIN_LIGHT_OFF_SECONDS} с`;
  }

  const lightCycleDirty =
    !isLightCycleOnInvalid &&
    !isLightCycleOffInvalid &&
    (lightCycleOnSeconds !== lightCycle.on || lightCycleOffSeconds !== lightCycle.off);

  const canSubmitLightCycle = !lightCycleValidationError && lightCycleDirty && !isLightCyclePending;
  const canResetLightCycle =
    !isLightCyclePending &&
    (lightCycleInput.on !== String(lightCycle.on) || lightCycleInput.off !== String(lightCycle.off));

  const handleLightCycleOnChange = (event: ChangeEvent<HTMLInputElement>) => {
    setLightCycleInput((prev) => ({ ...prev, on: event.target.value }));
  };

  const handleLightCycleOffChange = (event: ChangeEvent<HTMLInputElement>) => {
    setLightCycleInput((prev) => ({ ...prev, off: event.target.value }));
  };

  const handleResetLightCycle = () => {
    setLightCycleInput({ on: String(lightCycle.on), off: String(lightCycle.off) });
  };

  const handleSubmitLightCycle = () => {
    if (!canSubmitLightCycle || Number.isNaN(lightCycleOnSeconds) || Number.isNaN(lightCycleOffSeconds)) {
      return;
    }

    setIsLightCyclePending(true);
    if (lightCyclePendingTimerRef.current != null) {
      window.clearTimeout(lightCyclePendingTimerRef.current);
    }
    lightCyclePendingTimerRef.current = window.setTimeout(() => {
      setIsLightCyclePending(false);
      lightCyclePendingTimerRef.current = null;
    }, 4000);

    setLightCycleInput({ on: String(lightCycleOnSeconds), off: String(lightCycleOffSeconds) });
    publishCmd(`LIGHTCYCLE ${lightCycleOnSeconds} ${lightCycleOffSeconds}`);
  };

  const stateActions: Array<{
    key: string;
    label: string;
    onClick: () => void;
    info: string;
    variant?: "secondary";
  }> = [
    {
      key: "show",
      label: "SHOW",
      onClick: sendShow,
      info: "Запрашивает актуальное состояние устройства.",
    },
    {
      key: "light-on",
      label: "LIGHT ON",
      onClick: () => sendLight("ON"),
      info: "Принудительно включает освещение.",
      variant: "secondary",
    },
    {
      key: "light-auto",
      label: "LIGHT AUTO",
      onClick: () => sendLight("AUTO"),
      info: "Возвращает освещение в автоматический режим.",
      variant: "secondary",
    },
    {
      key: "pump-auto",
      label: "PUMP AUTO",
      onClick: () => sendPump("AUTO"),
      info: "Переводит насос в автоматический режим.",
      variant: "secondary",
    },
    {
      key: "pump-on",
      label: "PUMP ON",
      onClick: () => sendPump("ON"),
      info: "Принудительно включает насос.",
      variant: "secondary",
    },
    {
      key: "pump-off",
      label: "PUMP OFF",
      onClick: () => sendPump("OFF"),
      info: "Принудительно выключает насос.",
      variant: "secondary",
    },
  ];


  // Бейджи флагов
  const flagBadges = (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      {flags.pump  && <span className="smart-badge">PUMP: {flags.pump}</span>}
      {flags.light && <span className="smart-badge">LIGHT: {flags.light}</span>}
      {flags.fill  && <span className="smart-badge">FILL: {flags.fill}</span>}
      {flags.water && <span className="smart-badge">WATER: {flags.water}</span>}
    </div>
  );

  const sensorRanking = useMemo(() => {
    const sensors = Array.from(new Set([...DEFAULT_SENSOR_ORDER, ...Object.keys(series)]));

    const entries: SensorRank[] = sensors.map((sensor) => {
      const points = series[sensor] ?? [];
      const latest = points.at(-1);
      return {
        sensor,
        value: latest?.v ?? null,
        ts: latest?.ts ?? null,
      };
    });

    const compareByName = (a: SensorRank, b: SensorRank) =>
      a.sensor.localeCompare(b.sensor, undefined, { numeric: true, sensitivity: "base" });

    const sorted = [...entries];

    switch (rankingMode) {
      case "name-asc":
        sorted.sort(compareByName);
        break;
      case "name-desc":
        sorted.sort((a, b) => compareByName(b, a));
        break;
      case "humidity-asc":
        sorted.sort((a, b) => {
          if (a.value == null && b.value == null) return compareByName(a, b);
          if (a.value == null) return 1;
          if (b.value == null) return -1;
          if (a.value === b.value) return compareByName(a, b);
          return a.value - b.value;
        });
        break;
      case "humidity-desc":
        sorted.sort((a, b) => {
          if (a.value == null && b.value == null) return compareByName(a, b);
          if (a.value == null) return 1;
          if (b.value == null) return -1;
          if (a.value === b.value) return compareByName(a, b);
          return b.value - a.value;
        });
        break;
    }

    return sorted;
  }, [series, rankingMode]);

  const currentRankingLabel = useMemo(() => {
    const found = RANKING_OPTIONS.find((option) => option.value === rankingMode);
    return found ? found.label : "";
  }, [rankingMode]);

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#05070f] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(77,163,255,0.22),_transparent_55%)]" />
      <div className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-[640px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,_rgba(56,189,248,0.4),_transparent_70%)] blur-3xl lg:block" />
      <div className="relative z-10 min-h-screen px-6 py-16">
        <div className="smart-wrap w-full">
          <div className="bento-section" ref={bentoRef}>
            <MagicBentoSpotlight gridRef={bentoRef} cardSelector=".magic-bento-card" />
            <section className="smart-grid smart-grid-cols">
              <div className="dashboard-sidebar">
                {/* Левая колонка: подключение */}
                <MagicBentoCard
                  as="aside"
                  className="smart-card magic-bento-card card--border-glow"
                  style={{ alignSelf: "start" }}
                  enableTilt={false}
                  enableMagnetism={false}
                  clickEffect={true}
                >
                  <h1>Устройство</h1>
                  <div className="smart-badge">DeviceID: <code>{deviceId}</code></div>

                  <div className="smart-row" style={{ marginTop: 10 }}>
                    <a href="/login">
                      <button className="smart-secondary">Сменить устройство</button>
                    </a>
                    <button
                      className="smart-secondary"
                      onClick={() => {
                        document.cookie = "deviceId=; Max-Age=0; path=/";
                        location.href = "/login";
                      }}
                    >
                      Забыть cookie
                    </button>
                  </div>

                  <h2 style={{ marginTop: 18 }}>MQTT</h2>
                  <details className="smart-accordion">
                    <summary>Параметры подключения</summary>
                    <div className="smart-accordion__content">
                      <div className="smart-row">
                        <div>
                          <label>Host</label>
                          <input value={host} onChange={(e) => setHost(e.target.value)} />
                        </div>
                        <div>
                          <label>WSS порт</label>
                          <input value={port} onChange={(e) => setPort(e.target.value)} />
                        </div>
                      </div>

                      <div className="smart-row">
                        <div>
                          <label>Путь</label>
                          <input value={path} onChange={(e) => setPath(e.target.value)} />
                        </div>
                        <div>
                          <label>Client ID</label>
                          <input
                            value={clientId}
                            onChange={(e) => setClientId(e.target.value)}
                            placeholder="auto"
                          />
                        </div>
                      </div>

                      <div className="smart-row">
                        <div>
                          <label>Username</label>
                          <input
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="optional"
                          />
                        </div>
                        <div>
                          <label>Password</label>
                          <input
                            type="text"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="optional"
                            autoComplete="current-password"
                          />
                        </div>
                      </div>
                    </div>
                  </details>
                  <div className="smart-row" style={{ marginTop: 8 }}>
                    <button onClick={handleConnect}>Подключиться</button>
                    <button className="smart-secondary" onClick={handleDisconnect}>Отключиться</button>
                  </div>

                  <div style={{ marginTop: 10 }}>{brokerBadge}</div>
                  <div style={{ marginTop: 8 }}>{flagBadges}</div>

                  <div className="smart-pill" style={{ marginTop: 10 }}>
                    Топики: <code>{topics.cmd} ⇄ {topics.status}</code>
                  </div>
                </MagicBentoCard>

                <MagicBentoCard
                  as="section"
                  className="smart-card magic-bento-card card--border-glow"
                  enableTilt={false}
                  enableMagnetism={false}
                >
                  <h1>Состояние</h1>
                  <div className="state-actions-grid">
                    {stateActions.map(action => (
                      <div key={action.key} className="state-action">
                        <button
                          type="button"
                          className={action.variant === "secondary" ? "smart-secondary" : undefined}
                          onClick={action.onClick}
                        >
                          {action.label}
                        </button>
                        <button
                          type="button"
                          className="state-action__info"
                          onClick={() => window.alert(action.info)}
                          aria-label={`Что делает ${action.label}`}
                        >
                          ?
                        </button>
                      </div>
                    ))}
                  </div>
                </MagicBentoCard>
              </div>

          {/* Правая колонка: состояния, зоны, графики  */}
          <div className="dashboard-main">
            <MagicBentoCard
              as="section"
              className="smart-card magic-bento-card card--border-glow"
              enableTilt={false}
              enableMagnetism={false}
            >
              <h1>Зоны & Пороги</h1>
              <Zones zones={zones} />
            </MagicBentoCard>

            <MagicBentoCard
              as="section"
              className="smart-card magic-bento-card card--border-glow"
              enableTilt={false}
              enableMagnetism={false}
            >
              <h1>Таймер освещения</h1>
              <p style={{ color: "var(--muted)", marginBottom: 12 }}>
                Управляет командой <code>LIGHTCYCLE</code> в секундах.
              </p>
              <div className="smart-row">
                <div>
                  <label htmlFor="light-cycle-on">Работа, сек</label>
                  <input
                    id="light-cycle-on"
                    type="number"
                    inputMode="numeric"
                    min={MIN_LIGHT_ON_SECONDS}
                    step={1}
                    value={lightCycleInput.on}
                    onChange={handleLightCycleOnChange}
                  />
                </div>
                <div>
                  <label htmlFor="light-cycle-off">Отдых, сек</label>
                  <input
                    id="light-cycle-off"
                    type="number"
                    inputMode="numeric"
                    min={MIN_LIGHT_OFF_SECONDS}
                    step={1}
                    value={lightCycleInput.off}
                    onChange={handleLightCycleOffChange}
                  />
                </div>
              </div>
              {lightCycleValidationError && (
                <div style={{ color: "var(--err)", marginTop: 8 }}>
                  {lightCycleValidationError}
                </div>
              )}
              <div className="smart-row" style={{ marginTop: 12 }}>
                <button
                  type="button"
                  onClick={handleSubmitLightCycle}
                  disabled={!canSubmitLightCycle}
                >
                  {isLightCyclePending ? "Сохраняем..." : "Обновить цикл"}
                </button>
                <button
                  type="button"
                  className="smart-secondary"
                  onClick={handleResetLightCycle}
                  disabled={!canResetLightCycle}
                >
                  Сбросить
                </button>
              </div>
              <div className="smart-pill" style={{ marginTop: 10 }}>
                Текущий цикл: {lightCycle.on} с / {lightCycle.off} с
              </div>
              <div style={{ marginTop: 6, color: "var(--muted)" }}>
                Минимум работы — {MIN_LIGHT_ON_SECONDS} с, минимум отдыха — {MIN_LIGHT_OFF_SECONDS} с
              </div>
            </MagicBentoCard>

            <MagicBentoCard
              as="section"
              className="smart-card magic-bento-card card--border-glow"
              enableTilt={false}
              enableMagnetism={false}
            >
              <h1>Рейтинг датчиков</h1>
              <div className="sensor-ranking">
                <div className="sensor-ranking__header">
                  <span>Сортировка: {currentRankingLabel}</span>
                  <button
                    type="button"
                    className="sensor-ranking__toggle"
                    onClick={() => setRankingControlsOpen((prev) => !prev)}
                    aria-expanded={rankingControlsOpen}
                  >
                    {rankingControlsOpen ? "Свернуть фильтры" : "Показать фильтры"}
                  </button>
                </div>
                {rankingControlsOpen && (
                <div className="sensor-ranking__controls">
                  {RANKING_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      className={`sensor-ranking__option${rankingMode === option.value ? " is-active" : ""}`}
                      onClick={() => setRankingMode(option.value)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
                )}
                <ol className="sensor-ranking__list">
                  {sensorRanking.map((item, index) => (
                    <li key={item.sensor}>
                      <span>
                        <span className="sensor-ranking__position">{index + 1}</span>
                        {item.sensor}
                      </span>
                      <span className="smart-pill">
                        {item.value == null ? "--" : item.value.toLocaleString("ru-RU")}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </MagicBentoCard>

            <MagicBentoCard
              as="section"
              className="smart-card magic-bento-card card--border-glow"
              enableTilt={false}
              enableMagnetism={false}
            >
              <h1>Графики влажности</h1>
              <TelemetryChart series={series} />
            </MagicBentoCard>
          </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
