// app/d/[deviceId]/DashboardInner.tsx
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ComponentProps } from "react";
import { useMQTT } from "@/components/MQTTProvider";
import TelemetryChart from "@/components/TelemetryChart";
import Zones from "@/components/Zones";
import { MagicBentoCard, MagicBentoSpotlight } from "@/components/MagicBento";
import {
  parseStatusLine,
  type ZonesMap,
  type ZoneState,
} from "@/lib/telemetry";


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
  const [liveSensors, setLiveSensors] = useState<Record<string, { value: number; ts: number }>>({});
  const [zones, setZones] = useState<ZonesMap>(new Map());
  const [flags, setFlags] = useState<{ pump?: string; light?: string; fill?: string; water?: string }>({});
  const [rankingMode, setRankingMode] = useState<RankingMode>("name-asc");
  const [rankingControlsOpen, setRankingControlsOpen] = useState(false);
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});
  const [notifications, setNotifications] = useState<NotificationEntry[]>([]);
  const bentoRef = useRef<HTMLDivElement | null>(null);
  const autoConnectDeviceRef = useRef<string | null>(null);
  const prevFlagsRef = useRef<{ pump?: string; light?: string; fill?: string; water?: string }>({});
  const prevZonesRef = useRef<ZonesMap>(new Map());

  const toggleSection = useCallback((sectionKey: string) => {
    setCollapsedSections(prev => ({
      ...prev,
      [sectionKey]: !prev[sectionKey],
    }));
  }, []);

  const pushNotification = useCallback((message: string) => {
    setNotifications(prev => {
      const entry: NotificationEntry = {
        id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        ts: Date.now(),
        message,
      };
      const next = [entry, ...prev];
      if (next.length > NOTIFICATIONS_LIMIT) next.length = NOTIFICATIONS_LIMIT;
      return next;
    });
  }, []);

const INGEST_QS_TOKEN = "queriembtr";

type Point = { ts: number; v: number };
type Series = Record<string, Point[]>;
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
type NotificationEntry = { id: string; ts: number; message: string };
const NOTIFICATIONS_LIMIT = 20;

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
  setLiveSensors(prev => {
    const next = { ...prev };
    for (const [sensor, v] of Object.entries(values)) {
      next[sensor] = { value: v, ts };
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
    const hasZoneUpdate = parsed.length > 0;
    const hasFlagUpdate =
      f.pump !== undefined ||
      f.light !== undefined ||
      f.fill !== undefined ||
      f.water !== undefined;

    if (!hasZoneUpdate && !hasFlagUpdate) return;

    const prevZones = prevZonesRef.current;
    const prevFlags = prevFlagsRef.current;
    const pumpWasOn = prevFlags.pump === "ON";
    const startedZones: typeof parsed = [];

    if (hasZoneUpdate) {
      const nextZones = new Map(prevZones) as ZonesMap;
      parsed.forEach(({ k, min, max, mode, val }) => {
        const prevState = prevZones.get(k);
        if (mode === "ON" && (prevState?.mode ?? null) !== "ON") {
          startedZones.push({ k, min, max, mode, val });
        }
        nextZones.set(k, { min, max, mode });
      });
      setZones(nextZones);
      prevZonesRef.current = nextZones;
    }

    if (hasFlagUpdate) {
      const nextFlags = { ...prevFlags };
      if (f.pump !== undefined) nextFlags.pump = f.pump;
      if (f.light !== undefined) nextFlags.light = f.light;
      if (f.fill !== undefined) nextFlags.fill = f.fill;
      if (f.water !== undefined) nextFlags.water = f.water;

      const pumpIsOn = nextFlags.pump === "ON";

      if (pumpIsOn && !pumpWasOn) {
        pushNotification("Насосная система запущена");

        const zonesInferred =
          startedZones.length > 0
            ? startedZones
            : parsed.filter(
                (zone) =>
                  zone.val !== undefined &&
                  zone.min !== undefined &&
                  zone.val < zone.min
              );

        const zonesToReport =
          zonesInferred.length > 0
            ? zonesInferred
            : parsed
                .filter((zone) => zone.val !== undefined)
                .sort((a, b) => (a.val ?? Infinity) - (b.val ?? Infinity))
                .slice(0, 1);

        if (zonesToReport.length === 0) {
          pushNotification("Активная зона полива не определена");
        } else {
          zonesToReport.forEach((zone) => {
            const valueText =
              zone.val === undefined ? "" : ` (влажность ${zone.val})`;
            pushNotification(`Полив активирован в зоне ${zone.k}${valueText}`);
          });
        }
      }

      setFlags(nextFlags);
      prevFlagsRef.current = nextFlags;
    }

    if (startedZones.length > 0 && pumpWasOn) {
      startedZones.forEach((zone) => {
        const valueText =
          zone.val === undefined ? "" : ` (влажность ${zone.val})`;
        pushNotification(`Полив переключен на зону ${zone.k}${valueText}`);
      });
    }
  }, [messages, topics.status, onMqttMessage, pushNotification]);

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
    const sensors = Array.from(new Set([...DEFAULT_SENSOR_ORDER, ...Object.keys(liveSensors)]));

    const entries: SensorRank[] = sensors.map((sensor) => {
      const latest = liveSensors[sensor];
      return {
        sensor,
        value: latest?.value ?? null,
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
  }, [liveSensors, rankingMode]);

  const currentRankingLabel = useMemo(() => {
    const found = RANKING_OPTIONS.find((option) => option.value === rankingMode);
    return found ? found.label : "";
  }, [rankingMode]);

  type CollapsibleCardProps = ComponentProps<typeof MagicBentoCard> & {
    sectionKey: string;
    title: string;
  };

  function CollapsibleCard({ sectionKey, title, children, ...cardProps }: CollapsibleCardProps) {
    const isCollapsed = collapsedSections[sectionKey] ?? false;
    const contentRef = useRef<HTMLDivElement | null>(null);
    const hasMountedRef = useRef(false);

    useEffect(() => {
      const el = contentRef.current;
      if (!el) return;

      const duration = 260;
      let rafId: number | null = null;
      let timeoutId: number | null = null;

      if (!hasMountedRef.current) {
        el.style.maxHeight = isCollapsed ? "0px" : "none";
        el.style.opacity = isCollapsed ? "0" : "1";
        el.style.overflow = isCollapsed ? "hidden" : "visible";
        hasMountedRef.current = true;
        return;
      }

      el.style.transition = `max-height ${duration}ms ease, opacity ${duration}ms ease`;

      if (isCollapsed) {
        el.style.overflow = "hidden";
        el.style.opacity = "1";
        el.style.maxHeight = `${el.scrollHeight}px`;
        rafId = requestAnimationFrame(() => {
          el.style.maxHeight = "0px";
          el.style.opacity = "0";
        });
      } else {
        el.style.overflow = "hidden";
        el.style.opacity = "0";
        el.style.maxHeight = "0px";
        rafId = requestAnimationFrame(() => {
          el.style.maxHeight = `${el.scrollHeight}px`;
          el.style.opacity = "1";
          timeoutId = window.setTimeout(() => {
            if (!isCollapsed) {
              el.style.maxHeight = "none";
              el.style.overflow = "visible";
            }
          }, duration);
        });
      }

      return () => {
        if (rafId !== null) cancelAnimationFrame(rafId);
        if (timeoutId !== null) window.clearTimeout(timeoutId);
      };
    }, [isCollapsed]);

    return (
      <MagicBentoCard {...cardProps}>
        <div className="collapsible-card">
          <div className="collapsible-card__header">
            <h1>{title}</h1>
            <button
              type="button"
              className="collapsible-card__toggle"
              onClick={() => toggleSection(sectionKey)}
              aria-expanded={!isCollapsed}
              aria-label={`${isCollapsed ? "Развернуть" : "Свернуть"} блок "${title}"`}
            >
              <span className={`collapsible-card__chevron${!isCollapsed ? " is-open" : ""}`} />
            </button>
          </div>
          <div ref={contentRef} className="collapsible-card__content">
            {children}
          </div>
        </div>
      </MagicBentoCard>
    );
  }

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
                <CollapsibleCard
                  sectionKey="device-meta"
                  title="Устройство"
                  as="aside"
                  className="smart-card magic-bento-card card--border-glow"
                  style={{ alignSelf: "start" }}
                  enableTilt={false}
                  enableMagnetism={false}
                  clickEffect={true}
                >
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
                      Очистить cookie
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
                </CollapsibleCard>

                <CollapsibleCard
                  sectionKey="actions"
                  title="Команды"
                  as="section"
                  className="smart-card magic-bento-card card--border-glow"
                  enableTilt={false}
                  enableMagnetism={false}
                >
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
                          aria-label={`Инфо о действии ${action.label}`}
                        >
                          ?
                        </button>
                      </div>
                    ))}
                  </div>
                </CollapsibleCard>
              </div>

              {/* Правая колонка: состояния, зоны, графики  */}
              <div className="dashboard-main">
                <CollapsibleCard
                  sectionKey="ranking"
                  title="Рейтинг датчиков"
                  as="section"
                  className="smart-card magic-bento-card card--border-glow"
                  enableTilt={false}
                  enableMagnetism={false}
                >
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
                </CollapsibleCard>

                <CollapsibleCard
                  sectionKey="telemetry"
                  title="График влажности"
                  as="section"
                  className="smart-card magic-bento-card card--border-glow"
                  enableTilt={false}
                  enableMagnetism={false}
                >
                  <TelemetryChart series={series} />
                </CollapsibleCard>

                <CollapsibleCard
                  sectionKey="notifications"
                  title="Уведомления"
                  as="section"
                  className="smart-card magic-bento-card card--border-glow"
                  enableTilt={false}
                  enableMagnetism={false}
                >
                  {notifications.length === 0 ? (
                    <p className="notifications-empty">Пока нет активных событий.</p>
                  ) : (
                    <ul className="notifications-list">
                      {notifications.map((item) => (
                        <li key={item.id}>
                          <span className="notifications-list__time">
                            {new Date(item.ts).toLocaleTimeString("ru-RU", {
                              hour: "2-digit",
                              minute: "2-digit",
                              second: "2-digit",
                            })}
                          </span>
                          <span>{item.message}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </CollapsibleCard>
              
                <CollapsibleCard
                  sectionKey="zones"
                  title="Зоны & Пороги"
                  as="section"
                  className="smart-card magic-bento-card card--border-glow"
                  enableTilt={false}
                  enableMagnetism={false}
                >
                  <Zones zones={zones} />
                </CollapsibleCard>
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
