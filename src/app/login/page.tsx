"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MagicBentoCard, MagicBentoSpotlight } from "@/components/MagicBento";

export default function LoginPage() {
  const r = useRouter();
  const [deviceId, setDeviceId] = useState("");
  const bentoRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const cookie = document.cookie.split("; ").find(s => s.startsWith("deviceId="));
    if (cookie) setDeviceId(decodeURIComponent(cookie.split("=")[1]));
  }, []);

  const saveCookie = (val: string) => {
    const exp = new Date(Date.now() + 365 * 864e5).toUTCString();
    document.cookie = `deviceId=${encodeURIComponent(val)}; expires=${exp}; path=/`;
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#05070f] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(77,163,255,0.22),_transparent_55%)]" />
      <div className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-[640px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,_rgba(56,189,248,0.4),_transparent_70%)] blur-3xl lg:block" />
      <div className="relative z-10 flex min-h-screen items-center justify-center px-6 py-16">
        <div className="smart-wrap w-full">
          <div className="bento-section" ref={bentoRef}>
            <MagicBentoSpotlight gridRef={bentoRef} cardSelector=".magic-bento-card" />
            <MagicBentoCard
              as="section"
              className="smart-card magic-bento-card card--border-glow"
              enableTilt={false}
              enableMagnetism={false}
              clickEffect={true}
            >
              <h1>Подключить устройство</h1>
              <p className="smart-pill">Введите DeviceID вашего ESP32. Мы запомним его в cookie и перейдём на страницу устройства.</p>
              <label>DeviceID</label>
              <input value={deviceId} onChange={e => setDeviceId(e.target.value)} placeholder="например: 6825DD48FF88" />
              <div className="smart-row" style={{ marginTop: 8 }}>
                <button
                  onClick={() => {
                    if (!deviceId.trim()) return alert("Введите DeviceID");
                    saveCookie(deviceId.trim());
                    r.push(`/d/${encodeURIComponent(deviceId.trim())}`);
                  }}
                >
                  Перейти к устройству
                </button>
                <button
                  className="smart-secondary"
                  onClick={() => {
                    if (!deviceId.trim()) return alert("В cookie нет сохранённого DeviceID");
                    r.push(`/d/${encodeURIComponent(deviceId.trim())}`);
                  }}
                >
                  Использовать сохранённый
                </button>
              </div>
              <div className="smart-pill" style={{ marginTop: 10 }}>Совет: добавьте закладку вида /d/&lt;deviceId&gt;</div>
            </MagicBentoCard>
          </div>
        </div>
      </div>
    </main>
  );
}
