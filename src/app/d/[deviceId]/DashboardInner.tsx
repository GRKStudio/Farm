// app/d/[deviceId]/DashboardInner.tsx
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useMQTT } from "@/components/MQTTProvider";
import TelemetryChart from "@/components/TelemetryChart";
import Zones from "@/components/Zones";
import { MagicBentoCard, MagicBentoSpotlight } from "@/components/MagicBento";
import {
  parseStatusLine,
  type ZonesMap,
  type ZoneState,
} from "@/lib/telemetry";

type Series = Record<string, { ts: number; v: number }[]>;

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
  const [series, setSeries] = useState<Series>({});
  const [zones, setZones] = useState<ZonesMap>(new Map());
  const [flags, setFlags] = useState<{ pump?: string; light?: string; fill?: string; water?: string }>({});
  const bentoRef = useRef<HTMLDivElement | null>(null);
  const autoConnectDeviceRef = useRef<string | null>(null);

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

    const { zones: parsed, flags: f } = parseStatusLine(last.text);
    if (parsed.length === 0 && !f.pump && !f.light && !f.fill && !f.water) return;

    // обновление графиков (если прилетели S1..S6)
    setSeries((prev) => {
      const next = { ...prev };
      parsed.forEach((it) => {
        if (typeof it.val === "number") {
          const key = `S${it.k}`;
          const arr = next[key] ? [...next[key]] : [];
          arr.push({ ts: last.ts, v: it.val });
          next[key] = arr.slice(-1000);
        }
      });
      return next;
    });

    // обновление зон (Z1..Z6)
    setZones((prev) => {
      const next = new Map(prev) as ZonesMap;
      parsed.forEach(({ k, min, max, mode }) => next.set(k, { min, max, mode }));
      return next;
    });

    // обновление флагов
    if (f.pump || f.light || f.fill || f.water) setFlags(f);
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


  // Бейджи флагов
  const flagBadges = (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      {flags.pump  && <span className="smart-badge">PUMP: {flags.pump}</span>}
      {flags.light && <span className="smart-badge">LIGHT: {flags.light}</span>}
      {flags.fill  && <span className="smart-badge">FILL: {flags.fill}</span>}
      {flags.water && <span className="smart-badge">WATER: {flags.water}</span>}
    </div>
  );

  return (
    <main className="smart-wrap">
      <div className="bento-section" ref={bentoRef}>
        <MagicBentoSpotlight gridRef={bentoRef} cardSelector=".magic-bento-card" />
        <section className="smart-grid smart-grid-cols">
          {/* Левая колонка: подключение */}
          <MagicBentoCard
            as="aside"
            className="smart-card magic-bento-card card--border-glow"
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

          {/* Правая колонка: состояния, зоны, графики  */}
          <div className="smart-grid">
            <MagicBentoCard
              as="section"
              className="smart-card magic-bento-card card--border-glow"
              enableTilt={false}
              enableMagnetism={false}
            >
              <h1>Состояние</h1>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 8 }}>
                <div className="smart-row">
                  <button onClick={sendShow}>SHOW</button>
                  <button className="smart-secondary" onClick={() => sendLight("ON")}>LIGHT ON</button>
                  <button className="smart-secondary" onClick={() => sendLight("AUTO")}>LIGHT AUTO</button>
                </div>
                <div className="smart-row">
                  <button className="smart-secondary" onClick={() => sendPump("AUTO")}>PUMP AUTO</button>
                  <button className="smart-secondary" onClick={() => sendPump("ON")}>PUMP ON</button>
                  <button className="smart-secondary" onClick={() => sendPump("OFF")}>PUMP OFF</button>
                </div>
              </div>

              <div className="smart-status">
                {messages.length
                  ? messages.map((m) =>
                      `[${new Date(m.ts).toLocaleTimeString()}] ${m.topic}: ${m.text}`
                    ).join("")
                  : "— нет данных —"}
              </div>
            </MagicBentoCard>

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
              <h1>Графики влажности</h1>
              <TelemetryChart series={series} />
            </MagicBentoCard>
          </div>
        </section>
      </div>
    </main>
  );
}

