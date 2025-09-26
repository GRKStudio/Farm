"use client";

import MagicBento from "@/components/MagicBento";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function LoginPage() {
  const r = useRouter();
  const [deviceId, setDeviceId] = useState("");

  useEffect(() => {
    const cookie = document.cookie.split("; ").find((s) => s.startsWith("deviceId="));
    if (cookie) setDeviceId(decodeURIComponent(cookie.split("=")[1]));
  }, []);

  const saveCookie = (val: string) => {
    const exp = new Date(Date.now() + 365 * 864e5).toUTCString();
    document.cookie = `deviceId=${encodeURIComponent(val)}; expires=${exp}; path=/`;
  };

  return (
    <main className="min-h-screen bg-[#05070f] px-6 py-16 text-white">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-12 lg:flex-row lg:items-stretch">
        <section className="smart-card flex-1">
          <h1>Device Access</h1>
          <p className="smart-pill">
            Save your ESP32 DeviceID here. The value will be stored in a cookie and reused for the dashboard.
          </p>
          <label>DeviceID</label>
          <input
            value={deviceId}
            onChange={(e) => setDeviceId(e.target.value)}
            placeholder="Example: 6825DD48FF88"
          />
          <div className="smart-row" style={{ marginTop: 8 }}>
            <button
              onClick={() => {
                if (!deviceId.trim()) return alert("DeviceID is required");
                saveCookie(deviceId.trim());
                r.push(`/d/${encodeURIComponent(deviceId.trim())}`);
              }}
            >
              Save & open dashboard
            </button>
            <button
              className="smart-secondary"
              onClick={() => {
                if (!deviceId.trim()) return alert("DeviceID is required");
                r.push(`/d/${encodeURIComponent(deviceId.trim())}`);
              }}
            >
              Open without saving
            </button>
          </div>
          <div className="smart-pill" style={{ marginTop: 10 }}>
            Tip: dashboard is available at /d/&lt;deviceId&gt;
          </div>
        </section>

        <aside className="flex flex-1 items-center justify-center">
          <div className="relative w-full max-w-xl overflow-hidden rounded-[32px] border border-white/10 bg-[#060010]/60 p-4 shadow-[0_24px_60px_rgba(8,16,32,0.55)] backdrop-blur">
            <MagicBento enableSpotlight enableBorderGlow enableTilt enableMagnetism glowColor="77, 163, 255" />
          </div>
        </aside>
      </div>
    </main>
  );
}



