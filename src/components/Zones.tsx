"use client";
import { useMemo } from "react";
import { useMQTT } from "./MQTTProvider";
import type { ZoneState } from "@/lib/telemetry";

export default function Zones({ zones }: { zones: Map<number, ZoneState> }) {
  const { publishCmd } = useMQTT();
  const entries = useMemo(
    () => Array.from(zones.entries()).sort((a, b) => a[0] - b[0]),
    [zones],
  );

  return (
    <div className="zones-grid">
      {entries.length === 0
        ? "Загрузите данные (SHOW), чтобы увидеть зоны."
        : entries.map(([k, z]) => (
            <div key={k} className="smart-card zone-card">
              <div className="zone-card__header">
                <h2>Зона {k}</h2>
                <span className="smart-pill">{z.mode}</span>
              </div>

              <div className="zone-thresholds">
                <div className="smart-slider">
                  <div>MIN{k}</div>
                  <input
                    type="range"
                    min={0}
                    max={1800}
                    step={10}
                    defaultValue={z.min}
                    onChange={(e) => {
                      /* локальное отображение */
                    }}
                    id={`min-${k}`}
                  />
                  <div>
                    <span id={`minv-${k}`}>{z.min}</span>
                  </div>
                </div>

                <div className="smart-slider">
                  <div>MAX{k}</div>
                  <input
                    type="range"
                    min={0}
                    max={1800}
                    step={10}
                    defaultValue={z.max}
                    id={`max-${k}`}
                  />
                  <div>
                    <span id={`maxv-${k}`}>{z.max}</span>
                  </div>
                </div>
              </div>

              <div className="smart-zone-controls zone-card__controls">
                <button className="smart-secondary" onClick={() => publishCmd(`Z${k} AUTO`)}>
                  Z{k} AUTO
                </button>
                <button className="smart-secondary" onClick={() => publishCmd(`Z${k} ON`)}>
                  Z{k} ON
                </button>
                <button className="smart-secondary" onClick={() => publishCmd(`Z${k} OFF`)}>
                  Z{k} OFF
                </button>
                <button
                  onClick={() => {
                    const min = Number((document.getElementById(`min-${k}`) as HTMLInputElement).value);
                    const max = Number((document.getElementById(`max-${k}`) as HTMLInputElement).value);
                    if (min >= max) {
                      alert("MIN должен быть меньше MAX");
                      return;
                    }
                    publishCmd(`SET MIN${k} ${min}`);
                    publishCmd(`SET MAX${k} ${max}`);
                    setTimeout(() => publishCmd("SHOW"), 150);
                  }}
                >
                  Обновить MIN/MAX
                </button>
              </div>
            </div>
          ))}
    </div>
  );
}
